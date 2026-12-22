import { useEffect, useRef, useState } from 'react';
import { renderAsync } from 'docx-preview';
import { scrubDom } from '../../lib/scrub.js';
import { useT } from '../../lib/settings.jsx';
import { useSettings } from '../../lib/settings.jsx';
import { useDomFind, FindBar, FindButton } from './Find.jsx';
import { Notice, ToolButton, ViewerControls, Label, errText, vo, errMsg } from './common.jsx';

export default function DocxViewer({ bytes, slot }) {
  const t = useT(), { theme } = useSettings();
  useEffect(() => { if (host.current) host.current.dataset.theme = theme; }, [theme]);
  const host = useRef(null), box = useRef(null);
  const [state, setState] = useState({ loading: true, error: null }), [zoom, setZoom] = useState(1), [pageW, setPageW] = useState(0);
  useEffect(() => {
    let dead = false;
    (async () => {
      const root = host.current.shadowRoot || host.current.attachShadow({ mode: 'open' }); // isolates document styles from the app
      root.replaceChildren();
      // docx-preview paints `.docx-wrapper { background: gray }`; in dark mode use the shared viewer surround instead.
      const surround = document.createElement('style');
      surround.textContent = ':host([data-theme="dark"]) .docx-wrapper { background: rgb(var(--viewer-bg)) !important; }';
      root.append(surround);
      const styles = document.createElement('div'), body = document.createElement('div');
      root.append(styles, body);
      await renderAsync(bytes.slice(0), body, styles, { inWrapper: true, breakPages: true, useBase64URL: true, ignoreLastRenderedPageBreak: true });
      if (dead) return;
      scrubDom(root); // renderer output is treated as untrusted
      const pw = body.querySelector('section')?.offsetWidth || 0;
      setPageW(pw); if (pw && box.current) setZoom(Math.min(1, (box.current.clientWidth - 32) / pw));
      setState({ loading: false, error: null });
    })().catch((e) => !dead && setState({ loading: false, error: e }));
    return () => { dead = true; };
  }, [bytes]);
  const find = useDomFind(() => host.current?.shadowRoot, [state.loading]);
  const fit = () => pageW && box.current && setZoom(Math.min(1.5, (box.current.clientWidth - 32) / pageW));
  const z = (f) => setZoom((v) => Math.max(0.25, Math.min(3, +(v * f).toFixed(2))));
  return (
    <div className="relative h-full bg-viewer">
      <FindBar find={find} />
      {state.error && <div className="absolute inset-0 z-10"><Notice error text={t('v.docx.error', { msg: errMsg(state.error, t) })} /></div>}
      {state.loading && <div className="absolute inset-0 z-10"><Notice text={t('v.docx.rendering')} /></div>}
      <ViewerControls slot={slot}>
        <ToolButton icon="pi-search-minus" title={t('v.zoomOut')} className={vo(2)} onClick={() => z(1 / 1.15)} />
        <Label className={vo(1, true)}>{Math.round(zoom * 100)}%</Label>
        <ToolButton icon="pi-search-plus" title={t('v.zoomIn')} className={vo(3)} onClick={() => z(1.15)} />
        <ToolButton icon="pi-arrows-h" title={t('v.fitWidth')} className={vo(4, true)} onClick={fit} />
        <FindButton find={find} className={vo(10, true)} />
      </ViewerControls>
      <div ref={box} className="h-full overflow-auto" aria-label={t('v.docx.doc')}><div ref={host} style={{ zoom }} /></div>
    </div>
  );
}
