import { useEffect, useRef, useState } from 'react';
import { PptxViewer as Viewer } from '@meshesha/pptxjs';
import '@meshesha/pptxjs/style.css';
import { scrubDom } from '../../lib/scrub.js';
import { useT } from '../../lib/settings.jsx';
import { Notice, ToolButton, ViewerControls, Label, errText, vo, errMsg } from './common.jsx';

export default function PptxViewer({ bytes, slot }) {
  const t = useT();
  const host = useRef(null), viewer = useRef(null);
  const [st, setSt] = useState({ loading: true, error: null, count: 0, index: 0, mode: 'slideshow' });
  useEffect(() => {
    let dead = false;
    const v = new Viewer(host.current, { mode: 'slideshow', scale: 'fit', slideshow: { nav: false } });
    viewer.current = v;
    const scrub = () => scrubDom(v.element);
    v.on('slidechange', ({ index }) => { scrub(); setSt((s) => ({ ...s, index })); });
    v.load(bytes.slice(0)).then(() => { if (dead) return; scrub(); setSt((s) => ({ ...s, loading: false, count: v.slideCount, index: v.currentIndex })); })
      .catch((e) => !dead && setSt((s) => ({ ...s, loading: false, error: e })));
    return () => { dead = true; try { v.destroy(); } catch { /* already gone */ } };
  }, [bytes]);
  const v = () => viewer.current;
  const setMode = (mode) => { v().setMode(mode); setSt((s) => ({ ...s, mode })); setTimeout(() => scrubDom(v().element), 50); };
  return (
    <div className="relative h-full bg-viewer">
      {st.error && <div className="absolute inset-0 z-10"><Notice error text={t('v.pptx.error', { msg: errMsg(st.error, t) })} /></div>}
      {st.loading && <div className="absolute inset-0 z-10"><Notice text={t('v.pptx.rendering')} /></div>}
      <ViewerControls slot={slot}>
        <ToolButton icon="pi-chevron-left" title={t('v.pptx.prev')} className={vo(2)} disabled={st.mode !== 'slideshow' || st.index <= 0} onClick={() => v().prev()} />
        <Label className={vo(1, true)}>{st.count ? `${st.index + 1} / ${st.count}` : '–'}</Label>
        <ToolButton icon="pi-chevron-right" title={t('v.pptx.next')} className={vo(3)} disabled={st.mode !== 'slideshow' || st.index >= st.count - 1} onClick={() => v().next()} />
        <ToolButton icon="pi-image" title={t('v.pptx.single')} className={vo(4)} active={st.mode === 'slideshow'} onClick={() => setMode('slideshow')} />
        <ToolButton icon="pi-list" title={t('v.pptx.all')} className={vo(5)} active={st.mode === 'list'} onClick={() => setMode('list')} />
        <ToolButton icon="pi-expand" title={t('v.pptx.full')} className={vo(6, true)} disabled={st.loading || !!st.error} onClick={() => v().enterFullscreen().catch(() => {})} />
      </ViewerControls>
      <div ref={host} className="h-full" />
    </div>
  );
}
