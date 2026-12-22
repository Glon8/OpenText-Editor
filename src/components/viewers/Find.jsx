import { useEffect, useRef, useState } from 'react';
import ToolButton from '../ToolButton.jsx';
import { findRanges, paint, clearPaint, scrollToRange } from '../../lib/domFind.js';
import { shortcutLabel } from '../../config/shortcuts.js';
import { useT } from '../../lib/settings.jsx';

/** Open/query state plus Ctrl+F (open) and Esc (close). Only mounted while a searchable viewer is open. */
export function useFindUi() {
  const [open, setOpen] = useState(false), [query, setQuery] = useState('');
  const inputRef = useRef(null), openRef = useRef(false); openRef.current = open;
  useEffect(() => {
    const onKey = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.code === 'KeyF' && !e.altKey && !e.shiftKey) {
        e.preventDefault(); setOpen(true);
        setTimeout(() => { inputRef.current?.focus(); inputRef.current?.select(); }, 0);
      } else if (e.key === 'Escape' && openRef.current) setOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);
  return { open, setOpen, query, setQuery, inputRef };
}

/** Find for viewers that render into the DOM (DOCX, RTF, ODT, TEX). `getRoot` returns the node to search. */
export function useDomFind(getRoot, deps = []) {
  const ui = useFindUi(), st = useRef({ ranges: [], idx: 0 }), [res, setRes] = useState({ total: 0, current: 0 });
  useEffect(() => {
    const root = getRoot();
    if (!ui.open || !root || !ui.query.trim()) { clearPaint(); st.current = { ranges: [], idx: 0 }; setRes({ total: 0, current: 0 }); return; }
    const ranges = findRanges(root, ui.query);
    st.current = { ranges, idx: 0 }; setRes({ total: ranges.length, current: ranges.length ? 1 : 0 });
    if (ranges.length) { paint(ranges, ranges[0], root); scrollToRange(ranges[0]); } else clearPaint();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ui.open, ui.query, ...deps]);
  useEffect(() => clearPaint, []);
  const step = (d) => {
    const { ranges } = st.current; if (!ranges.length) return;
    const idx = (st.current.idx + d + ranges.length) % ranges.length; st.current.idx = idx;
    setRes({ total: ranges.length, current: idx + 1 });
    paint(ranges, ranges[idx], getRoot()); scrollToRange(ranges[idx]);
  };
  return { ui, total: res.total, current: res.current, next: () => step(1), prev: () => step(-1) };
}

export function FindButton({ find, className = '' }) {
  const t = useT();
  return <ToolButton icon="pi-search" title={`${t('edit.find')} (${shortcutLabel('find')})`} className={className} active={find.ui.open}
    onClick={() => { find.ui.setOpen(!find.ui.open); setTimeout(() => find.ui.inputRef.current?.focus(), 0); }} />;
}

export function FindBar({ find }) {
  const t = useT(), { ui, total, current } = find;
  if (!ui.open) return null;
  return (
    <div role="search" className="absolute right-5 top-3 z-30 flex items-center gap-1 rounded-md border border-line bg-paper px-2 py-1 text-xs text-ink shadow-lg">
      <input ref={ui.inputRef} autoFocus value={ui.query} placeholder={t('find.placeholder')} aria-label={t('edit.find')}
        onChange={(e) => ui.setQuery(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Enter') { e.preventDefault(); e.shiftKey ? find.prev() : find.next(); }
          else if (e.key === 'Escape') { e.preventDefault(); ui.setOpen(false); }
        }}
        className="h-6 w-44 rounded border border-line bg-paper px-2 text-ink outline-none focus:border-accent" />
      <span className="min-w-[3.5rem] text-center tabular-nums text-mute" aria-live="polite">
        {ui.query.trim() ? (total ? `${current} / ${total}` : t('find.none')) : ''}
      </span>
      <button type="button" className="tb h-6 min-w-6 px-0" title={t('find.prev')} aria-label={t('find.prev')} disabled={!total} onClick={find.prev}><i className="pi pi-chevron-up text-[10px]" /></button>
      <button type="button" className="tb h-6 min-w-6 px-0" title={t('find.next')} aria-label={t('find.next')} disabled={!total} onClick={find.next}><i className="pi pi-chevron-down text-[10px]" /></button>
      <button type="button" className="tb h-6 min-w-6 px-0" title={t('find.close')} aria-label={t('find.close')} onClick={() => ui.setOpen(false)}><i className="pi pi-times text-[10px]" /></button>
    </div>
  );
}
