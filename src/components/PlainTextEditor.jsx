import { useEffect, useRef } from 'react';
import { graphemeCount } from '../lib/text.js';

export default function PlainTextEditor({ content, onChange, onSelection, config }) {
  const ref = useRef(null), cb = useRef(onSelection); cb.current = onSelection;
  useEffect(() => {
    const report = () => {
      const el = ref.current;
      if (!el || document.activeElement !== el) return;
      const before = el.value.slice(0, el.selectionStart);
      let line = 1; for (let i = before.indexOf('\n'); i !== -1; i = before.indexOf('\n', i + 1)) line++;
      cb.current?.({ line, col: graphemeCount(before.slice(before.lastIndexOf('\n') + 1)) + 1, linked: false });
    };
    cb.current?.({ line: 1, col: 1, linked: false });
    document.addEventListener('selectionchange', report);
    return () => document.removeEventListener('selectionchange', report);
  }, []);
  return (
    <textarea ref={ref} value={content} onChange={(e) => onChange(e.target.value)} readOnly={!config.editable}
      spellCheck={false} aria-label="Document text"
      className="block h-full w-full resize-none bg-white px-10 py-8 font-mono text-[14px] leading-[1.7] text-ink outline-none" />
  );
}
