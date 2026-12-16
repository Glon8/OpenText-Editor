import ToolButton from './ToolButton.jsx';
import { indentMore, indentLess } from '@codemirror/commands';

export default function CodeToolbar({ view, config, wrap, onWrap, onFormatJson, vertical }) {
  const run = (cmd) => () => { if (view) { cmd(view); view.focus(); } };
  return (
    <div role="toolbar" aria-label="Code tools" className={vertical ? 'grid grid-cols-3 gap-0.5' : 'flex items-center gap-0.5'}>
      <span className="mr-1 rounded bg-black/[.06] px-1.5 py-0.5 font-mono text-[11px] text-mute" title="Language">{config.syntax}</span>
      <ToolButton icon="pi-angle-double-right" title="Indent selection" disabled={!config.editable || !view} onClick={run(indentMore)} />
      <ToolButton icon="pi-angle-double-left" title="Outdent selection" disabled={!config.editable || !view} onClick={run(indentLess)} />
      <ToolButton icon="pi-arrow-right-arrow-left" title="Wrap long lines" active={wrap} onClick={onWrap} />
      {config.syntax === 'json' && <ToolButton icon="pi-align-justify" title="Format JSON" disabled={!config.editable || !view} onClick={onFormatJson} />}
    </div>
  );
}
