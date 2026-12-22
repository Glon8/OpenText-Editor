import { useRef } from 'react';
import CodeMirrorView from './CodeMirrorView.jsx';
import MarkdownPreview from './MarkdownPreview.jsx';
import SplitDivider from './SplitDivider.jsx';
import usePersistentState from '../lib/usePersistentState.js';
import { MD_KEYS } from '../lib/markdownCommands.js';
import { EDIT_KEYS } from '../lib/editTools.js';
import { useT } from '../lib/settings.jsx';

// Small corner tag naming a split pane. It lives inside the pane, so it follows the pane when the divider moves.
const PaneLabel = ({ children }) => (
  <span aria-hidden className="pointer-events-none absolute right-4 top-2 z-10 select-none rounded bg-ink/10 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-mute">{children}</span>
);
const KEYS = [...MD_KEYS, ...EDIT_KEYS];

const MIN_PANEL = 240;

/** viewMode 'markdown': rendered, editable Markdown. 'split': raw source + preview with a draggable divider. */
export default function MarkdownEditor({ content, onChange, onSelection, config, viewMode, onViewMode, onViewReady }) {
  const t = useT(), box = useRef(null);
  const [ratio, setRatio] = usePersistentState('split.ratio', 0.5);
  const split = viewMode === 'split';
  const r = Math.round(ratio * 1000);
  // One stable element tree for both modes so the editor (and its undo history) survives switching.
  return (
    <div ref={box} className={split ? 'grid h-full' : 'h-full'}
      style={split ? { gridTemplateColumns: `minmax(${MIN_PANEL}px, ${r}fr) 1px minmax(${MIN_PANEL}px, ${1000 - r}fr)` } : undefined}>
      <div className="relative h-full min-h-0 min-w-0">
        <CodeMirrorView variant="prose" syntax="markdown" live={!split} value={content} onChange={onChange} onSelection={onSelection}
          readOnly={!config.editable} keys={KEYS} onReady={onViewReady} />
        {split && <PaneLabel>{t('mode.plain')}</PaneLabel>}
      </div>
      {split && <SplitDivider containerRef={box} ratio={ratio} onRatio={setRatio} minPx={MIN_PANEL} onCollapse={onViewMode} />}
      {split && <div className="relative h-full min-h-0 min-w-0"><MarkdownPreview content={content} /><PaneLabel>{t('mode.markdown')}</PaneLabel></div>}
    </div>
  );
}
