import CodeMirrorView from './CodeMirrorView.jsx';
import { MD_KEYS } from '../lib/markdownCommands.js';

// Raw text editing. It uses the same editor engine as Markdown mode so the Markdown toolbar can insert
// syntax into the plain text (no interpretation, no highlighting), with cursor info and undo intact.
export default function PlainTextEditor({ content, onChange, onSelection, config, onViewReady }) {
  return <CodeMirrorView variant="plain" syntax={config.canFormat ? 'markdown' : null} value={content} onChange={onChange}
    onSelection={onSelection} readOnly={!config.editable} keys={config.canFormat ? MD_KEYS : []} onReady={onViewReady} />;
}
