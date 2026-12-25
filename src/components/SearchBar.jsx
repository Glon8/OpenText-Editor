import { useT } from '../lib/settings.jsx';

/**
 * The one search bar used everywhere (Markdown, Plain, Code, document viewers, spreadsheets). It floats at the top-right of
 * its host area. File-specific controls are passed in: `inline` (toggles beside the navigation) and `children` (a second row).
 * `scheme-app` keeps it in the application theme even inside the always-light document viewers.
 */
export default function SearchBar({ query, onQuery, onNext, onPrev, onClose, total = 0, current = 0, status = null, inputRef, mainField = false,
  invalid = false, onKeyDown, inline = null, children = null, placeholder }) {
  const t = useT();
  const keys = (e) => {
    if (onKeyDown?.(e)) return;
    if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); onClose(); }
    else if (e.key === 'Enter' && e.target.dataset.nav !== undefined) { e.preventDefault(); e.shiftKey ? onPrev() : onNext(); }
  };
  const counter = status ?? (query.trim() ? (total ? `${current || '–'} / ${total}` : t('find.none')) : '');
  return (
    <div role="search" onKeyDown={keys}
      className="scheme-app absolute right-5 top-3 z-30 flex w-max max-w-[calc(100%-2.5rem)] flex-col gap-1 rounded-md border border-line bg-paper px-2 py-1 text-xs text-ink shadow-lg">
      <div className="flex items-center gap-1">
        <input ref={inputRef} autoFocus data-nav="" {...(mainField ? { 'main-field': 'true' } : {})} value={query} placeholder={placeholder || t('find.placeholder')} aria-label={t('edit.find')}
          aria-invalid={invalid || undefined} onChange={(e) => onQuery(e.target.value)}
          className={`h-6 w-44 rounded border bg-paper px-2 text-ink outline-none focus:border-accent ${invalid ? 'border-red-500' : 'border-line'}`} />
        <span className="min-w-[3.5rem] text-center tabular-nums text-mute" aria-live="polite">{counter}</span>
        <button type="button" className="tb h-6 min-w-6 px-0" title={t('find.prev')} aria-label={t('find.prev')} disabled={!total} onClick={onPrev}><i className="pi pi-chevron-up text-[10px]" /></button>
        <button type="button" className="tb h-6 min-w-6 px-0" title={t('find.next')} aria-label={t('find.next')} disabled={!total} onClick={onNext}><i className="pi pi-chevron-down text-[10px]" /></button>
        {inline}
        <button type="button" className="tb h-6 min-w-6 px-0" title={t('find.close')} aria-label={t('find.close')} onClick={onClose}><i className="pi pi-times text-[10px]" /></button>
      </div>
      {children && <div className="flex flex-wrap items-center gap-1">{children}</div>}
    </div>
  );
}
