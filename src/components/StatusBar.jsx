import { useDeferredValue, useMemo } from 'react';
import { graphemeCount } from '../lib/text.js';

export default function StatusBar({ doc, dirty, config, viewMode, status, cursor }) {
  const deferred = useDeferredValue(doc.content);
  const chars = useMemo(() => graphemeCount(deferred), [deferred]);
  const tone = status?.kind === 'error' ? 'text-red-700' : status?.kind === 'ok' ? 'text-accent' : 'text-mute';
  const textual = config.displayMode !== 'special';
  return (
    <footer className="flex h-6 shrink-0 items-center gap-3 border-t border-line bg-chrome px-3 text-[11px] text-mute">
      <span className="flex items-center gap-1.5 text-ink" title={dirty ? 'Unsaved changes' : 'No unsaved changes'}>
        <span className={`h-1.5 w-1.5 rounded-full ${dirty ? 'bg-amber-500' : 'bg-accent/50'}`} />{doc.name}
      </span>
      <span>{config.displayMode === 'code' ? config.syntax : config.viewModes ? viewMode : config.viewer || config.displayMode}</span>
      {!config.editable && <span>read-only</span>}
      <span role="status" className={`flex-1 truncate ${tone}`}>{status?.text}</span>
      {textual && <span className="tabular-nums">Characters: {chars.toLocaleString()} | Ln {cursor.line.toLocaleString()}, Col {cursor.col.toLocaleString()}</span>}
    </footer>
  );
}
