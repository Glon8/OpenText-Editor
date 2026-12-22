import { useCallback, useEffect, useRef, useState } from 'react';
import * as pdfjs from 'pdfjs-dist';
import workerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url';
import 'pdfjs-dist/web/pdf_viewer.css';
import { useT } from '../../lib/settings.jsx';
import { FindBar, FindButton, useFindUi } from './Find.jsx';
import { countIn, findRanges, paint, clearPaint, scrollToRange } from '../../lib/domFind.js';
import { Notice, ToolButton, ViewerControls, Label, errText, useAsync, vo, errMsg } from './common.jsx';

pdfjs.GlobalWorkerOptions.workerSrc = workerUrl;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

function Page({ pdf, num, scale, base, root, onLayer }) {
  const holder = useRef(null), canvas = useRef(null), text = useRef(null);
  const [visible, setVisible] = useState(false), [dims, setDims] = useState(null);
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { root: root.current, rootMargin: '900px 0px' });
    io.observe(holder.current); return () => io.disconnect();
  }, [root]);
  useEffect(() => {
    if (!visible) { if (canvas.current) { canvas.current.width = 0; text.current.replaceChildren(); } onLayer?.(num, null); return; }
    let dead = false, task, layer;
    (async () => {
      const page = await pdf.getPage(num); if (dead) return;
      const vp = page.getViewport({ scale }), ratio = window.devicePixelRatio || 1, c = canvas.current;
      setDims({ w: vp.width / scale, h: vp.height / scale });
      c.width = Math.floor(vp.width * ratio); c.height = Math.floor(vp.height * ratio);
      c.style.width = `${vp.width}px`; c.style.height = `${vp.height}px`;
      task = page.render({ canvasContext: c.getContext('2d'), canvas: c, viewport: vp, transform: ratio !== 1 ? [ratio, 0, 0, ratio, 0, 0] : undefined });
      await task.promise; if (dead) return;
      const t = text.current; t.replaceChildren();
      t.style.setProperty('--scale-factor', vp.scale); t.style.setProperty('--total-scale-factor', vp.scale); t.style.setProperty('--user-unit', '1');
      layer = new pdfjs.TextLayer({ textContentSource: page.streamTextContent(), container: t, viewport: vp });
      await layer.render(); // selectable text
      if (!dead) onLayer?.(num, t); // lets Find paint matches on this page
    })().catch(() => {}); // cancelled renders throw; ignore
    return () => { dead = true; task?.cancel(); layer?.cancel(); onLayer?.(num, null); };
  }, [visible, pdf, num, scale]);
  const d = dims || base;
  return (
    <div ref={holder} data-page={num} className="relative mx-auto mb-3 bg-paper shadow-md" style={{ width: d.w * scale, height: d.h * scale }}>
      <canvas ref={canvas} className="block" />
      <div ref={text} className="textLayer absolute inset-0" />
    </div>
  );
}

export default function PdfViewer({ bytes, slot }) {
  const t = useT();
  const root = useRef(null), list = useRef(null);
  const [zoom, setZoom] = useState('width'), [cur, setCur] = useState(1), [size, setSize] = useState({ w: 800, h: 600 });
  const { loading, error, data } = useAsync(async () => {
    const pdf = await pdfjs.getDocument({ data: new Uint8Array(bytes.slice(0)), isEvalSupported: false }).promise;
    const vp = (await pdf.getPage(1)).getViewport({ scale: 1 });
    return { pdf, base: { w: vp.width, h: vp.height } };
  }, [bytes]);
  useEffect(() => () => { data?.pdf.destroy(); }, [data]);

  // --- Find. Counts come from PDF.js text extraction for every page (rendered or not); matches are painted on the text
  // layers of pages that are currently rendered, with the same matching routine the DOM-based viewers use.
  const pdfDoc = data?.pdf, ui = useFindUi(), [res, setRes] = useState({ total: 0, current: 0 });
  const layers = useRef(new Map()), texts = useRef(new Map()), fx = useRef({ counts: [], cur: null, needScroll: false, total: 0 });
  const repaint = useRef(() => {});
  repaint.current = () => {
    if (!ui.open || !ui.query.trim()) { clearPaint(); return; }
    const all = []; let current = null;
    for (const [num, el] of layers.current) {
      const rs = findRanges(el, ui.query); all.push(...rs);
      if (fx.current.cur?.page === num) current = rs[fx.current.cur.idx] || null;
    }
    paint(all, current, document);
    if (current && fx.current.needScroll) { scrollToRange(current); fx.current.needScroll = false; }
  };
  const onLayer = useCallback((num, el) => { if (el) layers.current.set(num, el); else layers.current.delete(num); repaint.current(); }, []);
  const pageGroups = (n) => { // text lines of a page, split where PDF.js marks an end of line (the text layer inserts a <br> there)
    if (!texts.current.has(n)) texts.current.set(n, pdfDoc.getPage(n).then((p) => p.getTextContent()).then((tc) => {
      const lines = []; let line = '';
      for (const it of tc.items) { if (typeof it.str !== 'string') continue; line += it.str; if (it.hasEOL) { lines.push(line); line = ''; } }
      if (line) lines.push(line);
      return lines;
    }));
    return texts.current.get(n);
  };
  const goPage = (p) => list.current?.children[p - 1]?.scrollIntoView({ block: 'start' });
  const select = (g) => {
    let rest = g, hit = null;
    for (let i = 0; i < fx.current.counts.length && !hit; i++) { if (rest < fx.current.counts[i]) hit = { page: i + 1, idx: rest, g }; else rest -= fx.current.counts[i]; }
    fx.current.cur = hit; fx.current.needScroll = true;
    if (hit) goPage(hit.page);
    repaint.current();
  };
  useEffect(() => { texts.current = new Map(); }, [pdfDoc]);
  useEffect(() => {
    let dead = false;
    if (!pdfDoc || !ui.open || !ui.query.trim()) { clearPaint(); fx.current = { counts: [], cur: null, needScroll: false, total: 0 }; setRes({ total: 0, current: 0 }); return undefined; }
    (async () => {
      const counts = [];
      for (let n = 1; n <= pdfDoc.numPages; n += 8) {
        const batch = Array.from({ length: Math.min(8, pdfDoc.numPages - n + 1) }, (_, k) => pageGroups(n + k).then((g) => countIn(g, ui.query)));
        counts.push(...(await Promise.all(batch))); if (dead) return;
      }
      const total = counts.reduce((a, b) => a + b, 0);
      fx.current = { counts, cur: null, needScroll: true, total };
      setRes({ total, current: total ? 1 : 0 });
      if (total) select(0); else repaint.current();
    })().catch(() => {});
    return () => { dead = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pdfDoc, ui.open, ui.query]);
  useEffect(() => clearPaint, []);
  const step = (d) => {
    const total = fx.current.total; if (!total) return;
    const g = ((fx.current.cur?.g ?? 0) + d + total) % total;
    setRes({ total, current: g + 1 }); select(g);
  };
  const find = { ui, total: res.total, current: res.current, next: () => step(1), prev: () => step(-1) };
  useEffect(() => {
    const el = root.current; if (!el) return;
    const ro = new ResizeObserver(() => setSize({ w: el.clientWidth, h: el.clientHeight })); ro.observe(el); return () => ro.disconnect();
  }, [data]);
  if (loading) return <Notice text={t('v.pdf.opening')} />;
  if (error) return <Notice error text={t('v.pdf.error', { msg: errMsg(error, t) })} />;

  const { pdf, base } = data, total = pdf.numPages;
  const fitW = (size.w - 40) / base.w, fitP = Math.min(fitW, (size.h - 32) / base.h);
  const scale = clamp(zoom === 'width' ? fitW : zoom === 'page' ? fitP : zoom, 0.1, 6);
  const go = (n) => { const p = clamp(n, 1, total); list.current?.children[p - 1]?.scrollIntoView({ block: 'start' }); setCur(p); };
  const onScroll = (e) => {
    const top = e.currentTarget.scrollTop + 40; let n = 1;
    for (const ch of list.current.children) { if (ch.offsetTop + ch.offsetHeight > top) break; n++; }
    setCur(Math.min(n, total));
  };
  return (
    <div ref={root} className="relative h-full bg-viewer">
      <FindBar find={find} />
      <ViewerControls slot={slot}>
        <ToolButton icon="pi-chevron-up" title={t('v.pdf.prev')} className={vo(3)} disabled={cur <= 1} onClick={() => go(cur - 1)} />
        <input aria-label={t('v.pdf.page')} value={cur} onChange={(e) => /^\d*$/.test(e.target.value) && e.target.value && go(+e.target.value)}
          className={`h-7 w-9 justify-self-center rounded border border-line bg-paper px-1 text-center text-xs leading-none tabular-nums text-ink outline-none focus:border-accent ${vo(1)}`} />
        <Label className={vo(2)}>/ {total}</Label>
        <ToolButton icon="pi-chevron-down" title={t('v.pdf.next')} className={vo(4)} disabled={cur >= total} onClick={() => go(cur + 1)} />
        <ToolButton icon="pi-search-minus" title={t('v.zoomOut')} className={vo(6)} onClick={() => setZoom(clamp(+(scale / 1.2).toFixed(2), 0.1, 6))} />
        <Label className={vo(5, true)}>{Math.round(scale * 100)}%</Label>
        <ToolButton icon="pi-search-plus" title={t('v.zoomIn')} className={vo(7)} onClick={() => setZoom(clamp(+(scale * 1.2).toFixed(2), 0.1, 6))} />
        <ToolButton icon="pi-arrows-h" title={t('v.fitWidth')} className={vo(8)} active={zoom === 'width'} onClick={() => setZoom('width')} />
        <ToolButton icon="pi-window-maximize" title={t('v.fitPage')} className={vo(9)} active={zoom === 'page'} onClick={() => setZoom('page')} />
        <FindButton find={find} className={vo(10, true)} />
      </ViewerControls>
      <div className="h-full overflow-auto px-5 py-4" onScroll={onScroll} tabIndex={0} aria-label={t('v.pdf.pages')}>
        <div ref={list} className="w-max min-w-full">
          {Array.from({ length: total }, (_, i) => <Page key={i} pdf={pdf} num={i + 1} scale={scale} base={base} root={root} onLayer={onLayer} />)}
        </div>
      </div>
    </div>
  );
}
