import { useEffect, useRef } from 'react';
import { odtToDom } from '../../lib/odt.js';
import { scrubDom } from '../../lib/scrub.js';
import { Notice, errText, useAsync } from './common.jsx';

export default function OdtViewer({ bytes }) {
  const host = useRef(null);
  const { loading, error, data } = useAsync(async () => { const r = await odtToDom(bytes); scrubDom(r.root); return r; }, [bytes]);
  useEffect(() => { if (data && host.current) host.current.replaceChildren(data.root); }, [data]);
  if (loading) return <Notice text="Reading document…" />;
  if (error) return <Notice error text={`Could not read this ODT file: ${errText(error)}`} />;
  return (
    <div className="h-full overflow-auto bg-[#dfe3ea] p-6">
      {data.skipped > 0 && <p className="mx-auto mb-3 max-w-[52rem] rounded bg-amber-50 px-3 py-1.5 text-xs text-amber-900">{data.skipped} unsupported element(s) (drawings, charts, formulas) were omitted.</p>}
      <div ref={host} className="odt mx-auto min-h-[60%] max-w-[52rem] whitespace-pre-wrap bg-white p-12 text-[15px] leading-relaxed text-black shadow-md" />
    </div>
  );
}
