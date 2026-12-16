import CodeMirrorView from './CodeMirrorView.jsx';
import { EDIT_KEYS } from '../lib/editTools.js';
export default function CodeEditor({ content, onChange, onSelection, config, wrap, onViewReady }) {
  return <CodeMirrorView variant="code" syntax={config.syntax} value={content} onChange={onChange} onSelection={onSelection}
    readOnly={!config.editable} wrap={wrap} keys={EDIT_KEYS} onReady={onViewReady} />;
}
