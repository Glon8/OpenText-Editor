import { useEffect, useRef } from 'react';
import { Compartment, EditorState } from '@codemirror/state';
import { EditorView, keymap } from '@codemirror/view';
import { indentWithTab } from '@codemirror/commands';
import { basicSetup, minimalSetup } from 'codemirror';
import { languageFor } from '../lib/languages.js';

/** Thin controlled wrapper around CodeMirror 6. `variant`: 'code' (full IDE-style) or 'prose' (Markdown source). */
export default function CodeMirrorView({ value, onChange, syntax, readOnly = false, wrap = false, variant = 'code', keys = [], onReady }) {
  const host = useRef(null), view = useRef(null), last = useRef(value);
  const onChangeRef = useRef(onChange); onChangeRef.current = onChange;
  const comp = useRef({ lang: new Compartment(), ro: new Compartment(), wrap: new Compartment() });

  useEffect(() => {
    const c = comp.current, prose = variant === 'prose';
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
          EditorView.updateListener.of((u) => {
            if (u.docChanged) { last.current = u.state.doc.toString(); onChangeRef.current?.(last.current); }
          }),
        ],
      }),
    });
    view.current = v; onReady?.(v);
    return () => { onReady?.(null); v.destroy(); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [variant]);

  useEffect(() => { // external content change (load, new file)
    const v = view.current;
    if (v && value !== last.current) { last.current = value; v.dispatch({ changes: { from: 0, to: v.state.doc.length, insert: value } }); }
  }, [value]);
  useEffect(() => { view.current?.dispatch({ effects: comp.current.lang.reconfigure(languageFor(syntax)) }); }, [syntax]);
  useEffect(() => { view.current?.dispatch({ effects: comp.current.ro.reconfigure([EditorState.readOnly.of(readOnly), EditorView.editable.of(!readOnly)]) }); }, [readOnly]);
  useEffect(() => { view.current?.dispatch({ effects: comp.current.wrap.reconfigure(wrap || variant === 'prose' ? EditorView.lineWrapping : []) }); }, [wrap, variant]);

  return <div ref={host} className={`h-full min-h-0 ${variant === 'prose' ? 'cm-prose' : ''}`} />;
}
