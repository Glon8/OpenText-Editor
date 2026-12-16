import { useRef, useState } from 'react';
import EditorModeSwitcher from './EditorModeSwitcher.jsx';
import MarkdownToolbar from './MarkdownToolbar.jsx';
import CodeToolbar from './CodeToolbar.jsx';
import FileDropdown from './FileDropdown.jsx';
import OptionsDropdown from './OptionsDropdown.jsx';
import HelpDropdown from './HelpDropdown.jsx';
import ToolbarPositionController from './ToolbarPositionController.jsx';
import EditTools from './EditTools.jsx';
import { useT } from '../lib/settings.jsx';

const SHELL = {
  top: 'border-b', bottom: 'border-t', left: 'border-r', right: 'border-l',
  floating: 'absolute z-40 rounded-lg border shadow-xl max-w-[min(780px,calc(100vw-16px))]',
};
const PLACEMENT = { top: 'below', floating: 'below', bottom: 'above', left: 'right', right: 'left' };

export default function ApplicationToolbar({ position, onPosition, floatPos, onFloatMove, config, viewMode, onViewMode, view, file, help, code, linked, hasSelection, onNotify, onSlot }) {
  const t = useT();
  const [openId, setOpenId] = useState(null);
  const root = useRef(null);
  const vertical = position === 'left' || position === 'right';
  const placement = PLACEMENT[position];
  const modes = config.viewModes || [];
  const hasMd = modes.includes('markdown');
  const mode = hasMd ? viewMode : config.displayMode === 'plain' ? 'plain' : null;
  const special = config.displayMode === 'special';
  const mdActive = hasMd && config.canFormat; // formatting inserts Markdown syntax in every mode, including Plain
  const dd = { openId, setOpenId, placement, autoFlip: position === 'floating' };
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));

  const startDrag = (e) => {
    const r = root.current.getBoundingClientRect(), ox = e.clientX - r.left, oy = e.clientY - r.top;
    const move = (ev) => onFloatMove({ x: clamp(ev.clientX - ox, 0, window.innerWidth - 120), y: clamp(ev.clientY - oy, 0, window.innerHeight - 48) });
    const up = () => { window.removeEventListener('pointermove', move); document.body.style.cursor = ''; };
    document.body.style.cursor = 'grabbing';
    window.addEventListener('pointermove', move); window.addEventListener('pointerup', up, { once: true });
  };
  const gripKey = (e) => {
    const d = { ArrowLeft: [-16, 0], ArrowRight: [16, 0], ArrowUp: [0, -16], ArrowDown: [0, 16] }[e.key];
    if (d) { e.preventDefault(); onFloatMove({ x: clamp(floatPos.x + d[0], 0, window.innerWidth - 120), y: clamp(floatPos.y + d[1], 0, window.innerHeight - 48) }); }
  };
  const Sep = () => <span aria-hidden className={vertical ? 'my-0.5 h-px w-full bg-line' : 'mx-1 h-5 w-px bg-line'} />;

  return (
    <header ref={root} aria-label={t('tb.aria')} style={position === 'floating' ? { left: floatPos.x, top: floatPos.y } : undefined}
      className={`shrink-0 border-line bg-chrome ${SHELL[position]} ${vertical ? 'flex flex-col' : ''}`}>
      <div className={vertical ? 'flex w-[104px] flex-1 flex-col items-stretch gap-1.5 p-1.5' : 'flex flex-wrap items-center gap-x-1 gap-y-1 px-2 py-1'}>
        {position === 'floating' && (
          <div role="button" tabIndex={0} title={t('tb.moveTitle')} aria-label={t('tb.move')} onPointerDown={startDrag} onKeyDown={gripKey}
            className="tb cursor-grab touch-none select-none"><i className="pi pi-ellipsis-v text-xs" /><i className="pi pi-ellipsis-v -ml-2 text-xs" /></div>
        )}
        <div className={`flex ${vertical ? 'flex-col items-stretch' : 'items-center'} gap-0.5`}>
          <FileDropdown {...dd} {...file} />
          <OptionsDropdown {...dd} />
          <HelpDropdown {...dd} {...help} />
        </div>
        <Sep />
        {special
          ? <div ref={onSlot} aria-label={t('tb.viewerControls')} data-v={vertical ? '' : undefined} className={vertical ? 'grid grid-cols-2 gap-0.5' : 'flex flex-wrap items-center gap-0.5'} />
          : <EditorModeSwitcher current={mode} available={modes} onChange={onViewMode} vertical={vertical} />}
        {hasMd && config.canFormat && (<><Sep /><MarkdownToolbar view={view} enabled={mdActive} linked={linked} vertical={vertical} {...dd} /></>)}
        {config.displayMode === 'code' && (<><Sep /><CodeToolbar view={view} config={config} vertical={vertical} {...code} /></>)}
        {!special && (hasMd || config.displayMode === 'code') && (<><Sep /><EditTools view={view} hasSelection={hasSelection} vertical={vertical} onNotify={onNotify} /></>)}
        <div className={vertical ? 'mt-auto flex items-center justify-between border-t border-line pt-1.5' : 'ml-auto flex items-center'}>
          {position === 'floating' && <span className="mr-1 text-[11px] text-mute">{t('tb.floating')}</span>}
          <ToolbarPositionController {...dd} anchorBottom={vertical} position={position} onChange={onPosition} />
        </div>
      </div>
    </header>
  );
}
