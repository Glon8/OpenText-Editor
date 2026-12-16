export default function PlainTextEditor({ content, onChange, config }) {
  return (
    <textarea
      value={content} onChange={(e) => onChange(e.target.value)} readOnly={!config.editable}
      spellCheck={false} aria-label="Document text"
      className="block h-full w-full resize-none bg-white px-10 py-8 font-mono text-[14px] leading-[1.7] text-ink outline-none"
    />
  );
}
