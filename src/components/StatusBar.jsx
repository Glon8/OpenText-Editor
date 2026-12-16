import { useDeferredValue, useMemo } from 'react';
import { graphemeCount } from '../lib/text.js';
import { useT } from '../lib/settings.jsx';

export default function StatusBar({ doc, dirty, config, viewMode, status, cursor }) {
  const t = useT();
  const deferred = useDeferredValue(doc.content);
  const chars = useMemo(() => graphemeCount(deferred), [deferred]);
  const tone = status?.kind === 'error' ? 'text-red-700 dark:text-red-400' : status?.kind === 'ok' ? 'text-accent' : 'text-mute';
  const textual = config.displayMode !== 'special';
  return (
    <footer className="flex h-6 shrink-0 items-center gap-3 border-t border-line bg-chrome px-3 text-[11px] text-mute">
      <span className="flex items-center gap-1.5 text-ink" title={dirty ? t('status.unsaved') : t('status.saved')}>
        <span className={`h-1.5 w-1.5 rounded-full ${dirty ? 'bg-amber-500' : 'bg-accent/50'}`} />{doc.name}
      </span>
      <span>{config.displayMode === 'code' ? config.syntax : config.viewModes ? viewMode : config.viewer || config.displayMode}</span>
      {!config.editable && <span>{t('status.readOnly')}</span>}
      <span role="status" className={`flex-1 truncate ${tone}`}>{status?.text}</span>
      {textual && <span className="tabular-nums">{t('status.chars')}: {chars.toLocaleString()} | {t('status.ln')} {cursor.line.toLocaleString()}, {t('status.col')} {cursor.col.toLocaleString()}</span>}
    </footer>
  );
}
