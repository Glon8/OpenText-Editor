import { useEffect, useRef, useState } from 'react';
import ToolButton from '../ToolButton.jsx';
import SearchBar from '../SearchBar.jsx';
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

/** Find bar of the document viewers: the shared SearchBar; `extras` adds file-specific controls (e.g. spreadsheet scope). */
export function FindBar({ find, extras = null, status = null }) {
  const { ui } = find;
  if (!ui.open) return null;
  return (
    <SearchBar query={ui.query} onQuery={ui.setQuery} onNext={find.next} onPrev={find.prev} onClose={() => ui.setOpen(false)}
      total={find.total} current={find.current} status={status} inputRef={ui.inputRef}>{extras}</SearchBar>
  );
}
