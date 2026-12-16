import ToolButton from './ToolButton.jsx';
import { indentMore, indentLess } from '@codemirror/commands';
import { availableTools } from '../lib/codeTools.js';
import { useT } from '../lib/settings.jsx';

export default function CodeToolbar({ view, config, wrap, onWrap, onFormatJson, vertical }) {
  const t = useT();
  const run = (cmd) => () => { if (view) { cmd(view); view.focus(); } };
  const tools = view ? availableTools(view.state) : [];
  return (
    <div role="toolbar" aria-label={t('code.aria')} className={vertical ? 'grid grid-cols-3 gap-0.5' : 'flex items-center gap-0.5'}>
      {/* Vertical: its own full-width row, centred, clipped to the control. Horizontal: unchanged inline chip. */}
      <span title={t('code.language')} className={vertical
        ? 'col-span-full mb-0.5 flex h-7 min-w-0 items-center justify-center overflow-hidden rounded bg-ink/[.06] px-2 font-mono text-[11px] text-mute'
        : 'mr-1 rounded bg-ink/[.06] px-1.5 py-0.5 font-mono text-[11px] text-mute'}>
        <span className="truncate">{config.syntax}</span>
      </span>
      <ToolButton icon="pi-angle-double-right" title={t('code.indent')} disabled={!config.editable || !view} onClick={run(indentMore)} />
      <ToolButton icon="pi-angle-double-left" title={t('code.outdent')} disabled={!config.editable || !view} onClick={run(indentLess)} />
      <ToolButton icon="pi-arrow-right-arrow-left" title={t('code.wrap')} active={wrap} onClick={onWrap} />
      {config.syntax === 'json' && <ToolButton icon="pi-align-justify" title={t('code.formatJson')} disabled={!config.editable || !view} onClick={onFormatJson} />}
      {config.editable && tools.map((tl) => (
        <ToolButton key={tl.id} icon={tl.icon} title={t(tl.title)} onClick={run(tl.run)}>
          {tl.label && <span className="font-mono text-[12px] font-semibold">{tl.label}</span>}
        </ToolButton>
      ))}
    </div>
  );
}
