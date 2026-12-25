import { useEffect, useRef, useState } from 'react';
import { SearchQuery, setSearchQuery, getSearchQuery, findNext, findPrevious, replaceNext, replaceAll, selectMatches, closeSearchPanel } from '@codemirror/search';
import { EditorState } from '@codemirror/state';
import { runScopeHandlers } from '@codemirror/view';
import SearchBar from './SearchBar.jsx';
import { useT } from '../lib/settings.jsx';

const MAX = 10000;
/** Match total and the 1-based position of the match that is currently selected (0 when the selection is not a match). */
export function matchInfo(state) {
  const q = getSearchQuery(state);
  if (!q.valid || !q.search) return { total: 0, current: 0 };
  const sel = state.selection.main, it = q.getCursor(state);
  let total = 0, current = 0;
  for (let m = it.next(); !m.done; m = it.next()) {
    total++;
    if (!current && m.value.from === sel.from && m.value.to === sel.to) current = total;
    if (total >= MAX) break;
  }
  return { total, current };
}

const Toggle = ({ on, label, title, onClick }) => (
  <button type="button" aria-pressed={on} title={title} aria-label={title} onClick={onClick} className={`tb h-6 min-w-6 px-1 font-mono text-[11px] ${on ? 'tb-on' : ''}`}>{label}</button>
);

/**
 * CodeMirror's search (queries, next/previous, replace, case/regex/word) rendered with the shared SearchBar.
 * CodeMirror state stays the source of truth; this only draws it (`tick` changes make the parent re-render it).
 */
export default function CmSearchPanel({ view }) {
  const t = useT(), inputRef = useRef(null), [replaceOpen, setReplaceOpen] = useState(true);
  const q = getSearchQuery(view.state), { total, current } = matchInfo(view.state), readOnly = view.state.readOnly;
  const multi = view.state.facet(EditorState.allowMultipleSelections); // 'select all matches' needs multiple selections (Code editor only)
  useEffect(() => { inputRef.current?.focus(); inputRef.current?.select(); }, []);
  // Always start from CodeMirror's *current* query (not the one captured at the last render), so quick successive edits never overwrite each other.
  const set = (patch) => {
    const cur = getSearchQuery(view.state);
    view.dispatch({ effects: setSearchQuery.of(new SearchQuery({ search: cur.search, caseSensitive: cur.caseSensitive, regexp: cur.regexp, wholeWord: cur.wholeWord, literal: cur.literal, replace: cur.replace, ...(typeof patch === 'function' ? patch(cur) : patch) })) });
  };
  const close = () => { closeSearchPanel(view); view.focus(); };
  const scoped = (e) => { if (runScopeHandlers(view, e.nativeEvent, 'search-panel')) { e.preventDefault(); return true; } return false; }; // Esc, Ctrl+Alt+Enter, ...
  return (
    <SearchBar query={q.search} onQuery={(search) => set({ search })} onNext={() => findNext(view)} onPrev={() => findPrevious(view)} onClose={close}
      total={total} current={current} inputRef={inputRef} mainField invalid={!q.valid && !!q.search} onKeyDown={scoped}
      inline={<>
        <Toggle on={q.caseSensitive} label="Aa" title={t('find.case')} onClick={() => set((c) => ({ caseSensitive: !c.caseSensitive }))} />
        <Toggle on={q.regexp} label=".*" title={t('find.regex')} onClick={() => set((c) => ({ regexp: !c.regexp }))} />
        <Toggle on={q.wholeWord} label="W" title={t('find.word')} onClick={() => set((c) => ({ wholeWord: !c.wholeWord }))} />
        {multi && <button type="button" className="tb h-6 min-w-6 px-0" title={t('find.selectAll')} aria-label={t('find.selectAll')} onClick={() => selectMatches(view)}><i className="pi pi-list text-[10px]" /></button>}
        {!readOnly && <button type="button" className="tb h-6 min-w-6 px-0" aria-pressed={replaceOpen} title={t('find.replace')} aria-label={t('find.replace')} onClick={() => setReplaceOpen((o) => !o)}><i className={`pi ${replaceOpen ? 'pi-angle-up' : 'pi-angle-down'} text-[10px]`} /></button>}
      </>}>
      {!readOnly && replaceOpen && (<>
        <input value={q.replace} placeholder={t('find.replaceWith')} aria-label={t('find.replace')} onChange={(e) => set({ replace: e.target.value })}
          onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); replaceNext(view); } }}
          className="h-6 w-44 rounded border border-line bg-paper px-2 text-ink outline-none focus:border-accent" />
        <button type="button" className="tb h-6 px-2" onClick={() => replaceNext(view)}>{t('find.replace')}</button>
        <button type="button" className="tb h-6 px-2" onClick={() => replaceAll(view)}>{t('find.replaceAll')}</button>
      </>)}
    </SearchBar>
  );
}
