import { useDeferredValue, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { useT } from '../../lib/settings.jsx';

const ROW_H = 26, NUM_W = 48;
const MIN_COL = 40, MAX_COL = 1200, MIN_ROW = 18, MAX_ROW = 600; // manual resize limits: never unusable, never absurd
const CHAR_W = 7.2, PAD_X = 16, LINE_H = 18, PAD_Y = 8, AUTO_MAX = 360, SAMPLE = 1000, EST_LIMIT = 50000;
export const colName = (i) => { let s = ''; for (let n = i + 1; n > 0; n = Math.floor((n - 1) / 26)) s = String.fromCharCode(65 + ((n - 1) % 26)) + s; return s; };
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const longest = (v) => (v == null ? 0 : String(v).split('\n').reduce((m, l) => Math.max(m, l.length), 0));
const linesFor = (text, width) => {
  const perLine = Math.max(1, Math.floor((width - PAD_X) / CHAR_W));
  return text.split('\n').reduce((n, part) => n + Math.max(1, Math.ceil(part.length / perLine)), 0);
};

/**
 * Read-only, row-virtualised table shared by the spreadsheet and CSV viewers.
 * Column/row sizes start from the source (`widths` / `heights`, px, may be sparse) or the defaults and can be resized
 * by dragging the header / row-number edges (view-only; the data is never touched). `wrap` wraps cell text, widening
 * columns up to a limit and growing rows to fit; manual sizes always win over automatic ones.
 */
export default function DataGrid({ rows, header = null, widths = [], heights = [], defaultWidth = 120, wrap = false, find = null }) {
  const t = useT(), box = useRef(null), raf = useRef(0), measured = useRef(new Map());
  const [view, setView] = useState({ top: 0, h: 600 }), [tick, setTick] = useState(0);
  const [manualW, setManualW] = useState({}), [manualH, setManualH] = useState({});
  const cols = useMemo(() => Math.max(header?.length || 0, ...rows.slice(0, 5000).map((r) => r.length), 1), [rows, header]);

  useEffect(() => {
    const el = box.current; if (!el) return;
    const ro = new ResizeObserver(() => setView((v) => ({ ...v, h: el.clientHeight })));
    ro.observe(el); return () => ro.disconnect();
  }, []);
  const onScroll = (e) => { const top = e.currentTarget.scrollTop; cancelAnimationFrame(raf.current); raf.current = requestAnimationFrame(() => setView((v) => ({ ...v, top }))); };

  // Column widths: manual > (wrap: widest sampled content, between the source/default width and AUTO_MAX) > source > default.
  const auto = useMemo(() => {
    if (!wrap) return null;
    return Array.from({ length: cols }, (_, c) => {
      let w = longest(header?.[c]);
      for (let r = 0; r < Math.min(rows.length, SAMPLE); r++) w = Math.max(w, longest(rows[r][c]));
      return Math.min(AUTO_MAX, Math.max(widths[c] || defaultWidth, Math.ceil(w * CHAR_W + PAD_X + 4)));
    });
  }, [wrap, rows, header, cols, widths, defaultWidth]);
  const W = useMemo(() => Array.from({ length: cols }, (_, c) => manualW[c] ?? (wrap ? auto[c] : widths[c] || defaultWidth)), [cols, manualW, wrap, auto, widths, defaultWidth]);
  const Wd = useDeferredValue(W); // the expensive row estimate follows column drags without blocking them

  // Row heights: manual > (wrap: measured after layout, else estimated from the text) > source > default.
  const est = useMemo(() => {
    if (!wrap) return null;
    const out = new Float32Array(rows.length);
    for (let i = 0; i < rows.length; i++) {
      let lines = 1;
      if (i < EST_LIMIT) for (let c = 0; c < cols; c++) {
        const v = rows[i][c]; if (v == null || v === '') continue;
        const s = String(v); if (s.length * CHAR_W < Wd[c] - PAD_X && s.indexOf('\n') < 0) continue;
        lines = Math.max(lines, linesFor(s, Wd[c]));
      }
      out[i] = Math.max(ROW_H, lines * LINE_H + PAD_Y);
    }
    return out;
  }, [wrap, rows, cols, Wd]);
  const rowHeight = (i) => manualH[i] ?? (wrap ? measured.current.get(i) ?? Math.max(heights[i] || 0, est[i]) : heights[i] || ROW_H);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const tops = useMemo(() => { const a = new Float64Array(rows.length + 1); for (let i = 0; i < rows.length; i++) a[i + 1] = a[i] + rowHeight(i); return a; }, [rows, wrap, est, manualH, heights, tick]);
  useEffect(() => { measured.current.clear(); setTick((n) => n + 1); }, [wrap, manualW]); // measurements depend on column widths

  const at = (y) => { let lo = 0, hi = rows.length; while (lo < hi) { const m = (lo + hi) >> 1; if (tops[m + 1] <= y) lo = m + 1; else hi = m; } return lo; };
  const start = Math.max(0, at(view.top) - 8), end = Math.min(rows.length, at(view.top + view.h) + 9);

  useLayoutEffect(() => { // wrap: replace estimates with the real rendered heights
    if (!wrap || !box.current) return;
    let changed = false;
    for (const tr of box.current.querySelectorAll('tbody tr[data-i]')) {
      const i = +tr.dataset.i, h = Math.round(tr.offsetHeight);
      if (manualH[i] != null || !h || Math.abs(h - rowHeight(i)) <= 1) continue;
      measured.current.set(i, h); changed = true;
    }
    if (changed) setTick((n) => n + 1);
  });

  // Search: scroll the current match (row and column) into the visible area, below the sticky header and beside the row numbers.
  useEffect(() => {
    const cur = find?.current, el = box.current;
    if (!cur || !el) return;
    let top = el.scrollTop, left = el.scrollLeft;
    const viewH = el.clientHeight, viewW = el.clientWidth;
    if (cur.r >= 0) {
      const y = ROW_H + tops[cur.r], h = rowHeight(cur.r);
      if (y < top + ROW_H || y + h > top + viewH) top = Math.max(0, y - ROW_H - (viewH - ROW_H - h) / 2);
    } else top = 0;
    const x = NUM_W + W.slice(0, cur.c).reduce((a, b) => a + b, 0), w = W[cur.c] || defaultWidth;
    if (x < left + NUM_W || x + w > left + viewW) left = Math.max(0, x - NUM_W - (viewW - NUM_W - w) / 2);
    if (top !== el.scrollTop) el.scrollTop = top;
    if (left !== el.scrollLeft) el.scrollLeft = left;
    setView((v) => ({ ...v, top })); // render the rows around the new position right away
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [find?.current, find?.token]);
  const hl = (r, c) => { // match styling: all matches, plus a stronger one for the current match
    if (!find?.cells.has(r * 16384 + c)) return '';
    const cur = find.current;
    return cur && cur.r === r && cur.c === c ? ' bg-orange-300 text-[#1b2230] outline outline-2 -outline-offset-2 outline-orange-500' : ' bg-yellow-200 text-[#1b2230]';
  };
  const hlHead = (c) => (find?.headerCols.has(c) ? (find.current?.r === -1 && find.current.c === c ? ' !bg-orange-300 !text-[#1b2230]' : ' !bg-yellow-200 !text-[#1b2230]') : '');

  const drag = (e, get, set, min, max, axis) => { // shared pointer drag for column and row handles
    e.preventDefault(); e.stopPropagation();
    const el = e.currentTarget, p0 = axis === 'x' ? e.clientX : e.clientY, v0 = get();
    try { el.setPointerCapture?.(e.pointerId); } catch { /* capture is a nicety; dragging still works without it */ }
    const move = (ev) => set(clamp(v0 + (axis === 'x' ? ev.clientX : ev.clientY) - p0, min, max));
    const up = () => { el.removeEventListener('pointermove', move); el.removeEventListener('pointerup', up); };
    el.addEventListener('pointermove', move); el.addEventListener('pointerup', up);
  };
  const resetKey = (setter, k) => setter((m) => { const { [k]: _gone, ...rest } = m; return rest; });

  const total = NUM_W + W.reduce((a, b) => a + b, 0), slice = rows.slice(start, end);
  const th = 'sticky top-0 z-10 border-b border-r border-line bg-chrome px-2 text-left text-[11px] font-medium text-mute';
  return (
    <div ref={box} onScroll={onScroll} className="h-full overflow-auto bg-paper" tabIndex={0} aria-label={t('v.grid.table')}>
      <table className="border-separate border-spacing-0 text-[13px]" style={{ tableLayout: 'fixed', width: total }}>
        <colgroup><col style={{ width: NUM_W }} />{W.map((w, c) => <col key={c} style={{ width: w }} />)}</colgroup>
        <thead><tr style={{ height: ROW_H }}>
          <th className={`${th} left-0 z-20`} />
          {W.map((_, c) => (
            <th key={c} className={`${th} truncate${hlHead(c)}`}>
              {header ? header[c] ?? '' : colName(c)}
              <span role="separator" aria-orientation="vertical" data-col-resize={c} title={t('v.grid.resizeCol')}
                onPointerDown={(e) => drag(e, () => W[c], (v) => setManualW((m) => ({ ...m, [c]: v })), MIN_COL, MAX_COL, 'x')}
                onDoubleClick={() => resetKey(setManualW, c)}
                className="absolute right-0 top-0 h-full w-1.5 cursor-col-resize touch-none hover:bg-accent/60" />
            </th>
          ))}
        </tr></thead>
        <tbody>
          {start > 0 && <tr style={{ height: tops[start] }} />}
          {slice.map((r, k) => {
            const i = start + k, manual = manualH[i];
            return (
              <tr key={i} data-i={i} style={wrap && manual == null ? undefined : { height: rowHeight(i) }} className="hover:bg-accent/5">
                <td className="sticky left-0 border-b border-r border-line bg-chrome px-2 text-right align-top text-[11px] tabular-nums text-mute">
                  {i + 1}
                  <span role="separator" aria-orientation="horizontal" data-row-resize={i} title={t('v.grid.resizeRow')}
                    onPointerDown={(e) => drag(e, () => rowHeight(i), (v) => setManualH((m) => ({ ...m, [i]: v })), MIN_ROW, MAX_ROW, 'y')}
                    onDoubleClick={() => resetKey(setManualH, i)}
                    className="absolute bottom-0 left-0 h-1.5 w-full cursor-row-resize touch-none hover:bg-accent/60" />
                </td>
                {W.map((_, c) => wrap ? (
                  <td key={c} dir="auto" className={`border-b border-r border-line/60 px-2 py-1 align-top${hl(i, c)}`}>
                    <div className="whitespace-pre-wrap break-words" style={manual != null ? { maxHeight: manual - PAD_Y, overflow: 'hidden' } : undefined}>{r[c] ?? ''}</div>
                  </td>
                ) : (
                  <td key={c} dir="auto" title={String(r[c] ?? '')} className={`truncate border-b border-r border-line/60 px-2${hl(i, c)}`}>{r[c] ?? ''}</td>
                ))}
              </tr>
            );
          })}
          {end < rows.length && <tr style={{ height: tops[rows.length] - tops[end] }} />}
        </tbody>
      </table>
      {rows.length === 0 && <p className="p-6 text-sm text-mute">{t('v.grid.empty')}</p>}
    </div>
  );
}
