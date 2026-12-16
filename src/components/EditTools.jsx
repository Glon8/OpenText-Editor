import ToolButton from './ToolButton.jsx';
import { editTools, PasteBlockedError } from '../lib/editTools.js';
import { shortcutLabel } from '../config/shortcuts.js';
import { useT } from '../lib/settings.jsx';

const Scissors = () => (
  <svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" aria-hidden>
    <circle cx="4" cy="12" r="2" /><circle cx="12" cy="12" r="2" /><path d="M5.2 10.4 12 2M10.8 10.4 4 2" />
  </svg>
);

/** General editing tools, shared by the Markdown/Plain and Code header bars. Operates on the active editor view. */
export default function EditTools({ view, hasSelection, vertical, onNotify }) {
  const t = useT();
  const ro = !!view?.state.readOnly, off = !view;
  const run = (name) => async () => {
    try { await editTools[name](view); }
    catch (e) { onNotify?.(e instanceof PasteBlockedError ? t('edit.pasteBlocked') : t('edit.copyFail', { msg: e.message })); }
  };
  return (
    <div role="toolbar" aria-label={t('edit.aria')} className={vertical ? 'grid grid-cols-3 gap-0.5' : 'flex items-center gap-0.5'}>
      <ToolButton icon="pi-copy" title={t('edit.copy')} disabled={off || !hasSelection} onClick={run('copy')} />
      <ToolButton glyph={<Scissors />} title={t('edit.cut')} disabled={off || ro || !hasSelection} onClick={run('cut')} />
      <ToolButton icon="pi-clipboard" title={t('edit.paste')} disabled={off || ro} onClick={run('paste')} />
      <ToolButton icon="pi-expand" title={t('edit.selectAll')} disabled={off} onClick={run('selectAll')} />
      <ToolButton icon="pi-calendar-clock" title={`${t('edit.dateTime')} (${shortcutLabel('dateTime')})`} disabled={off || ro} onClick={run('dateTime')} />
      <ToolButton icon="pi-search" title={`${t('edit.find')} (${shortcutLabel('find')})`} disabled={off} onClick={run('find')} />
    </div>
  );
}
