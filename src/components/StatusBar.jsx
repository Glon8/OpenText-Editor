export default function StatusBar({ doc, dirty, config, viewMode, status }) {
  const words = doc.content.trim() ? doc.content.trim().split(/\s+/).length : 0;
  const tone = status?.kind === 'error' ? 'text-red-700' : status?.kind === 'ok' ? 'text-accent' : 'text-mute';
  return (
    <footer className="flex h-6 shrink-0 items-center gap-3 border-t border-line bg-chrome px-3 text-[11px] text-mute">
      <span className="flex items-center gap-1.5 text-ink" title={dirty ? 'Unsaved changes' : 'No unsaved changes'}>
        <span className={`h-1.5 w-1.5 rounded-full ${dirty ? 'bg-amber-500' : 'bg-accent/50'}`} />{doc.name}
      </span>
      <span>{config.displayMode === 'code' ? config.syntax : config.displayMode === 'markdown' ? `markdown / ${viewMode}` : config.displayMode}</span>
      {!config.editable && <span>read-only</span>}
      <span role="status" className={`flex-1 truncate ${tone}`}>{status?.text}</span>
      {config.displayMode !== 'special' && <span>{words} words</span>}
    </footer>
  );
}
