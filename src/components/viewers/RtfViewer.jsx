import { useEffect, useRef, useState } from 'react';
import { RTFJS } from 'rtf.js';
import { scrubDom } from '../../lib/scrub.js';
import { Notice, errText } from './common.jsx';

export default function RtfViewer({ bytes }) {
  const host = useRef(null), [st, setSt] = useState({ loading: true, error: null });
  useEffect(() => {
    let dead = false;
    (async () => {
      RTFJS.loggingEnabled(false);
      const els = await new RTFJS.Document(bytes.slice(0)).render();
      if (dead) return;
      host.current.replaceChildren(...els);
      scrubDom(host.current);
      setSt({ loading: false, error: null });
    })().catch((e) => !dead && setSt({ loading: false, error: e }));
    return () => { dead = true; };
  }, [bytes]);
  return (
    <div className="relative h-full overflow-auto bg-[#dfe3ea] p-6">
      {st.error && <div className="absolute inset-0 bg-white"><Notice error text={`Could not render this RTF file: ${errText(st.error)}`} /></div>}
      {st.loading && <Notice text="Rendering document…" />}
      <div ref={host} className="mx-auto min-h-[60%] max-w-[52rem] bg-white p-12 text-[14px] leading-relaxed text-black shadow-md" />
    </div>
  );
}
