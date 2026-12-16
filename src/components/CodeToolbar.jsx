import ToolButton from './ToolButton.jsx';
import { indentMore, indentLess } from '@codemirror/commands';
import { availableTools } from '../lib/codeTools.js';

const Sep = () => <span aria-hidden className="col-span-full my-0.5 h-px bg-line md:mx-0.5 md:my-0 md:h-5 md:w-px" />;

export default function CodeToolbar({ view, config, wrap, onWrap, onFormatJson, vertical }) {
  const run = (cmd) => () => { if (view) { cmd(view); view.focus(); } };
  const tools = view ? availableTools(view.state) : [];
  return (
    <div role="toolbar" aria-label="Code tools" className={vertical ? 'grid grid-cols-3 gap-0.5' : 'flex items-center gap-0.5'}>
      {/* Vertical: its own full-width row, centred, clipped to the control. Horizontal: unchanged inline chip. */}
      <span title="Language" className={vertical
        ? 'col-span-full mb-0.5 flex h-7 min-w-0 items-center justify-center overflow-hidden rounded bg-black/[.06] px-2 font-mono text-[11px] text-mute'
        : 'mr-1 rounded bg-black/[.06] px-1.5 py-0.5 font-mono text-[11px] text-mute'}>
        <span className="truncate">{config.syntax}</span>
      </span>
      <ToolButton icon="pi-angle-double-right" title="Indent selection" disabled={!config.editable || !view} onClick={run(indentMore)} />
      <ToolButton icon="pi-angle-double-left" title="Outdent selection" disabled={!config.editable || !view} onClick={run(indentLess)} />
      <ToolButton icon="pi-arrow-right-arrow-left" title="Wrap long lines" active={wrap} onClick={onWrap} />
      {config.syntax === 'json' && <ToolButton icon="pi-align-justify" title="Format JSON" disabled={!config.editable || !view} onClick={onFormatJson} />}
      {config.editable && tools.map((t) => (
        <ToolButton key={t.id} icon={t.icon} title={t.title} onClick={run(t.run)}>
          {t.label && <span className="font-mono text-[12px] font-semibold">{t.label}</span>}
        </ToolButton>
      ))}
    </div>
  );
}
