import { useRef } from 'react';
import CodeMirrorView from './CodeMirrorView.jsx';
import MarkdownPreview from './MarkdownPreview.jsx';
import SplitDivider from './SplitDivider.jsx';
import usePersistentState from '../lib/usePersistentState.js';
import { mdCommands } from '../lib/markdownCommands.js';

const run = (fn) => (v) => { fn(v); return true; };
const KEYS = [
  { key: 'Mod-b', run: run(mdCommands.bold) }, { key: 'Mod-i', run: run(mdCommands.italic) },
  { key: 'Mod-k', run: run(mdCommands.link) },
];
const MIN_PANEL = 240;

/** viewMode 'markdown': rendered, editable Markdown. 'split': raw source + preview with a draggable divider. */
export default function MarkdownEditor({ content, onChange, onSelection, config, viewMode, onViewMode, onViewReady }) {
  const box = useRef(null);
  const [ratio, setRatio] = usePersistentState('split.ratio', 0.5);
  const split = viewMode === 'split';
  const r = Math.round(ratio * 1000);
  // One stable element tree for both modes so the editor (and its undo history) survives switching.
  return (
    <div ref={box} className={split ? 'grid h-full' : 'h-full'}
      style={split ? { gridTemplateColumns: `minmax(${MIN_PANEL}px, ${r}fr) 1px minmax(${MIN_PANEL}px, ${1000 - r}fr)` } : undefined}>
      <div className="min-h-0 min-w-0">
        <CodeMirrorView variant="prose" syntax="markdown" live={!split} value={content} onChange={onChange} onSelection={onSelection}
          readOnly={!config.editable} keys={KEYS} onReady={onViewReady} />
      </div>
      {split && <SplitDivider containerRef={box} ratio={ratio} onRatio={setRatio} minPx={MIN_PANEL} onCollapse={onViewMode} />}
      {split && <div className="min-h-0 min-w-0"><MarkdownPreview content={content} /></div>}
    </div>
  );
}
