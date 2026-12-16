import PlainTextEditor from './PlainTextEditor.jsx';
import MarkdownEditor from './MarkdownEditor.jsx';
import CodeEditor from './CodeEditor.jsx';
import SpecialFileViewer from './SpecialFileViewer.jsx';

const DISPLAYS = { plain: PlainTextEditor, markdown: MarkdownEditor, code: CodeEditor, special: SpecialFileViewer };

/** Picks the display component from the registry config. No extension checks anywhere else. */
export default function DocumentDisplay({ doc, config, ...rest }) {
  const Display = DISPLAYS[config.displayMode] || PlainTextEditor;
  return <Display key={`${doc.id}:${config.displayMode}`} content={doc.content} name={doc.name} config={config} {...rest} />;
}
