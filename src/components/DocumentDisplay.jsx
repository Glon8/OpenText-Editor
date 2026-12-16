import PlainTextEditor from './PlainTextEditor.jsx';
import MarkdownEditor from './MarkdownEditor.jsx';
import CodeEditor from './CodeEditor.jsx';
import SpecialFileViewer from './SpecialFileViewer.jsx';
import { resolveDisplayMode } from '../extensions/registry.js';

const DISPLAYS = { plain: PlainTextEditor, markdown: MarkdownEditor, code: CodeEditor, special: SpecialFileViewer };

/** Picks the display component from the registry config and the active viewing mode. */
export default function DocumentDisplay({ doc, config, viewMode, ...rest }) {
  const resolved = resolveDisplayMode(config, viewMode);
  const Display = DISPLAYS[resolved] || PlainTextEditor;
  return <Display key={`${doc.id}:${resolved}`} content={doc.content} bytes={doc.bytes} name={doc.name} config={config} viewMode={viewMode} {...rest} />;
}
