import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Compartment, EditorState } from '@codemirror/state';
import { EditorView, keymap } from '@codemirror/view';
import { indentWithTab } from '@codemirror/commands';
import { search, searchKeymap, searchPanelOpen, setSearchQuery } from '@codemirror/search';
import CmSearchPanel from './CmSearchPanel.jsx';
import { HighlightStyle, syntaxHighlighting } from '@codemirror/language';
import { tags as g } from '@lezer/highlight';
import { useSettings } from '../lib/settings.jsx';
import { basicSetup, minimalSetup } from 'codemirror';
import { languageFor } from '../lib/languages.js';
import { livePreview } from '../lib/livePreview.js';
import { isLinked } from '../lib/markdownCommands.js';
import { graphemeCount } from '../lib/text.js';

// Syntax colours for dark mode (light mode keeps CodeMirror's default highlight style).
const darkStyle = HighlightStyle.define([
  { tag: [g.keyword, g.controlKeyword, g.moduleKeyword], color: '#c792ea' }, { tag: [g.operator, g.punctuation], color: '#89ddff' },
  { tag: [g.string, g.special(g.string)], color: '#c3e88d' }, { tag: [g.number, g.bool, g.null, g.atom], color: '#f78c6c' },
  { tag: [g.comment, g.lineComment, g.blockComment], color: '#7f8aa3', fontStyle: 'italic' },
  { tag: [g.function(g.variableName), g.function(g.propertyName)], color: '#82aaff' }, { tag: [g.typeName, g.className, g.namespace], color: '#ffcb6b' },
  { tag: [g.propertyName, g.attributeName], color: '#8bd5ca' }, { tag: [g.tagName], color: '#f07178' },
  { tag: g.heading, color: '#82aaff', fontWeight: 'bold' }, { tag: g.strong, fontWeight: 'bold' }, { tag: g.emphasis, fontStyle: 'italic' },
  { tag: [g.link, g.url], color: '#7cc4ff', textDecoration: 'underline' }, { tag: g.meta, color: '#9aa5ce' }, { tag: g.invalid, color: '#ff6b6b' },
]);
const themeExt = (dark) => (dark ? [EditorView.darkTheme.of(true), syntaxHighlighting(darkStyle)] : []);

const cursorInfo = (state, trackLinks) => {
  const h = state.selection.main.head, l = state.doc.lineAt(h);
  return { line: l.number, col: graphemeCount(l.text.slice(0, h - l.from)) + 1, linked: trackLinks ? isLinked(state) : false, empty: state.selection.ranges.every((r) => r.empty) };
};

/** Controlled wrapper around CodeMirror 6. `variant`: 'code' or 'prose' (Markdown). `live` renders Markdown in place. */
export default function CodeMirrorView({ value, onChange, onSelection, syntax, readOnly = false, wrap = false, variant = 'code', live = false, keys = [], onReady }) {
  const host = useRef(null), view = useRef(null), last = useRef(value);
  const onChangeRef = useRef(onChange); onChangeRef.current = onChange;
  const onSelRef = useRef(onSelection); onSelRef.current = onSelection;
  const comp = useRef({ lang: new Compartment(), ro: new Compartment(), wrap: new Compartment(), live: new Compartment(), theme: new Compartment() });
  const { theme, fontScale } = useSettings();
  const [panel, setPanel] = useState(null), [, setTick] = useState(0); // search panel host element + a counter that redraws it

  useEffect(() => {
    const c = comp.current, prose = variant !== 'code';
    const v = new EditorView({
      parent: host.current,
      state: EditorState.create({
        doc: value,
        extensions: [
          prose ? minimalSetup : basicSetup,
          keymap.of([...keys, ...(prose ? searchKeymap : [indentWithTab])]), // Markdown/Plain get the same search as Code
          // Same search engine as before; only the panel is replaced by the shared SearchBar (rendered below through a portal).
          search({ top: true, createPanel: () => { const dom = document.createElement('div'); dom.className = 'cm-unified-search'; return { dom, top: true, mount: () => setPanel(dom), destroy: () => setPanel(null) }; } }),
          c.theme.of(themeExt(theme === 'dark')),
          c.lang.of(languageFor(syntax)),
          c.ro.of([EditorState.readOnly.of(readOnly), EditorView.editable.of(!readOnly)]),
          c.wrap.of(wrap || prose ? EditorView.lineWrapping : []),
          c.live.of(live ? livePreview : []),
          EditorView.updateListener.of((u) => {
            if (u.docChanged) { last.current = u.state.doc.toString(); onChangeRef.current?.(last.current); }
            if (u.docChanged || u.selectionSet) onSelRef.current?.(cursorInfo(u.state, prose));
            if (searchPanelOpen(u.state) && (u.docChanged || u.selectionSet || u.transactions.some((tr) => tr.effects.some((e) => e.is(setSearchQuery))))) setTick((n) => n + 1);
          }),
        ],
      }),
    });
    view.current = v; onReady?.(v); onSelRef.current?.(cursorInfo(v.state, prose));
    return () => { onReady?.(null); v.destroy(); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [variant]);

  useEffect(() => {
    const v = view.current;
    if (v && value !== last.current) { last.current = value; v.dispatch({ changes: { from: 0, to: v.state.doc.length, insert: value } }); }
  }, [value]);
  useEffect(() => { view.current?.dispatch({ effects: comp.current.lang.reconfigure(languageFor(syntax)) }); }, [syntax]);
  useEffect(() => { view.current?.dispatch({ effects: comp.current.ro.reconfigure([EditorState.readOnly.of(readOnly), EditorView.editable.of(!readOnly)]) }); }, [readOnly]);
  useEffect(() => { view.current?.dispatch({ effects: comp.current.wrap.reconfigure(wrap || variant !== 'code' ? EditorView.lineWrapping : []) }); }, [wrap, variant]);
  useEffect(() => { view.current?.dispatch({ effects: comp.current.live.reconfigure(live ? livePreview : []) }); }, [live]);
  useEffect(() => { view.current?.dispatch({ effects: comp.current.theme.reconfigure(themeExt(theme === 'dark')) }); }, [theme]);
  useEffect(() => { const id = requestAnimationFrame(() => view.current?.requestMeasure()); return () => cancelAnimationFrame(id); }, [fontScale]); // re-measure after text size changes

  return (
    <>
      <div ref={host} className={`h-full min-h-0 ${variant === 'prose' ? 'cm-prose' : variant === 'plain' ? 'cm-plain' : ''} ${live ? 'cm-live' : ''}`} />
      {panel && view.current && createPortal(<CmSearchPanel view={view.current} />, panel)}
    </>
  );
}
