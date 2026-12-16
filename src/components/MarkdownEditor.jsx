import CodeMirrorView from './CodeMirrorView.jsx';
import MarkdownPreview from './MarkdownPreview.jsx';
import PlainTextEditor from './PlainTextEditor.jsx';
import { mdCommands } from '../lib/markdownCommands.js';

const run = (fn) => (v) => { fn(v); return true; };
const KEYS = [
  { key: 'Mod-b', run: run(mdCommands.bold) }, { key: 'Mod-i', run: run(mdCommands.italic) },
  { key: 'Mod-k', run: run(mdCommands.link) },
];

/** viewMode: 'markdown' (source), 'split' (source + preview) or 'plain' (raw text). */
export default function MarkdownEditor({ content, onChange, config, viewMode, onViewReady }) {
  if (viewMode === 'plain') return <PlainTextEditor content={content} onChange={onChange} config={config} />;
  const split = viewMode === 'split' && config.canPreview;
  // Same element tree for both modes so the source editor (and its undo history) survives switching.
  return (
    <div className={split ? 'grid h-full grid-cols-1 grid-rows-2 md:grid-cols-2 md:grid-rows-1' : 'h-full'}>
      <div className={`min-h-0 ${split ? 'border-b border-line md:border-b-0 md:border-r' : ''}`}>
        <CodeMirrorView variant="prose" syntax="markdown" value={content} onChange={onChange}
          readOnly={!config.editable} keys={KEYS} onReady={onViewReady} />
      </div>
      {split && <div className="min-h-0"><MarkdownPreview content={content} /></div>}
    </div>
  );
}
