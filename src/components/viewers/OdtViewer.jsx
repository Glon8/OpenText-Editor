import { useEffect, useRef } from 'react';
import { odtToDom } from '../../lib/odt.js';
import { scrubDom } from '../../lib/scrub.js';
import { useT } from '../../lib/settings.jsx';
import { useDomFind, FindBar, FindButton } from './Find.jsx';
import { Notice, ViewerControls, vo, errMsg, useAsync } from './common.jsx';

export default function OdtViewer({ bytes, slot }) {
  const t = useT();
  const host = useRef(null);
  const { loading, error, data } = useAsync(async () => { const r = await odtToDom(bytes); scrubDom(r.root); return r; }, [bytes]);
  useEffect(() => { if (data && host.current) host.current.replaceChildren(data.root); }, [data]);
  const find = useDomFind(() => host.current, [data]);
  if (loading) return <Notice text={t('v.odt.reading')} />;
  if (error) return <Notice error text={t('v.odt.error', { msg: errMsg(error, t) })} />;
  return (
    <div className="relative h-full bg-viewer">
      <FindBar find={find} />
      <ViewerControls slot={slot}><FindButton find={find} className={vo(10, true)} /></ViewerControls>
      <div className="h-full overflow-auto p-6">
      {data.skipped > 0 && <p className="mx-auto mb-3 max-w-[52rem] rounded bg-amber-50 px-3 py-1.5 text-xs text-amber-900">{t('v.odt.skipped', { n: data.skipped })}</p>}
      <div ref={host} className="odt mx-auto min-h-[60%] max-w-[52rem] whitespace-pre-wrap bg-paper p-12 text-[15px] leading-relaxed text-black shadow-md" />
      </div>
    </div>
  );
}
