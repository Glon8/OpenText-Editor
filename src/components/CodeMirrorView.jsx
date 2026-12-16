import { useEffect, useRef } from 'react';
import { Compartment, EditorState } from '@codemirror/state';
import { EditorView, keymap } from '@codemirror/view';
import { indentWithTab } from '@codemirror/commands';
import { basicSetup, minimalSetup } from 'codemirror';
import { languageFor } from '../lib/languages.js';
import { livePreview } from '../lib/livePreview.js';
import { isLinked } from '../lib/markdownCommands.js';
import { graphemeCount } from '../lib/text.js';

const cursorInfo = (state, trackLinks) => {
  const h = state.selection.main.head, l = state.doc.lineAt(h);
  return { line: l.number, col: graphemeCount(l.text.slice(0, h - l.from)) + 1, linked: trackLinks ? isLinked(state) : false };
};

/** Controlled wrapper around CodeMirror 6. `variant`: 'code' or 'prose' (Markdown). `live` renders Markdown in place. */
export default function CodeMirrorView({ value, onChange, onSelection, syntax, readOnly = false, wrap = false, variant = 'code', live = false, keys = [], onReady }) {
  const host = useRef(null), view = useRef(null), last = useRef(value);
  const onChangeRef = useRef(onChange); onChangeRef.current = onChange;
  const onSelRef = useRef(onSelection); onSelRef.current = onSelection;
  const comp = useRef({ lang: new Compartment(), ro: new Compartment(), wrap: new Compartment(), live: new Compartment() });

  useEffect(() => {
    const c = comp.current, prose = variant !== 'code';
    const v = new EditorView({
      parent: host.current,
      state: EditorState.create({
        doc: value,
        extensions: [
          prose ? minimalSetup : basicSetup,
          keymap.of([...keys, ...(prose ? [] : [indentWithTab])]),
          c.lang.of(languageFor(syntax)),
          c.ro.of([EditorState.readOnly.of(readOnly), EditorView.editable.of(!readOnly)]),
          c.wrap.of(wrap || prose ? EditorView.lineWrapping : []),
          c.live.of(live ? livePreview : []),
          EditorView.updateListener.of((u) => {
            if (u.docChanged) { last.current = u.state.doc.toString(); onChangeRef.current?.(last.current); }
            if (u.docChanged || u.selectionSet) onSelRef.current?.(cursorInfo(u.state, prose));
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

  return <div ref={host} className={`h-full min-h-0 ${variant === 'prose' ? 'cm-prose' : variant === 'plain' ? 'cm-plain' : ''} ${live ? 'cm-live' : ''}`} />;
}
