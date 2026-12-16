import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { fitPanel } from '../lib/placement.js';

const PLACE = { below: 'top-full left-0 mt-1', above: 'bottom-full left-0 mb-1', right: 'left-full top-0 ml-1', left: 'right-full top-0 mr-1' };
const PLACE_END = { below: 'top-full right-0 mt-1', above: 'bottom-full right-0 mb-1', right: 'left-full top-0 ml-1', left: 'right-full top-0 mr-1' };

export default function Dropdown({ id, openId, setOpenId, placement = 'below', alignEnd = false, anchorBottom = false, autoFlip = false, icon, label, title, glyph, className = '', children, panelClass = 'min-w-52' }) {
  const open = openId === id, root = useRef(null), panel = useRef(null);
  const [adj, setAdj] = useState({ flip: false, dx: 0, maxH: null }), dxRef = useRef(0);
  // Floating toolbar: measure the real space around the trigger each time the menu opens (or its content resizes).
  useLayoutEffect(() => {
    const reset = { flip: false, dx: 0, maxH: null };
    if (!open || !autoFlip) { dxRef.current = 0; setAdj((a) => (a.flip || a.dx || a.maxH ? reset : a)); return; }
    const measure = () => {
      const p = panel.current, t = root.current?.querySelector('button');
      if (!p || !t) return;
      const pr = p.getBoundingClientRect();
      const next = fitPanel({ trigger: t.getBoundingClientRect(), panelH: p.scrollHeight + 2, panelLeft: pr.left, panelRight: pr.right, dx: dxRef.current, vw: window.innerWidth, vh: window.innerHeight });
      dxRef.current = next.dx;
      setAdj((a) => (a.flip === next.flip && a.dx === next.dx && a.maxH === next.maxH ? a : next));
    };
    measure();
    const ro = new ResizeObserver(measure); ro.observe(panel.current);
    return () => ro.disconnect();
  }, [open, autoFlip]);
  const eff = adj.flip && placement === 'below' ? 'above' : placement;
  const panelStyle = autoFlip ? { ...(alignEnd ? { right: -adj.dx } : { left: adj.dx }), ...(adj.maxH ? { maxHeight: adj.maxH, overflowY: 'auto' } : {}) } : undefined;
  useEffect(() => {
    if (!open) return;
    panel.current?.querySelector('[role^="menuitem"]:not(:disabled)')?.focus();
    const down = (e) => { if (!root.current?.contains(e.target)) setOpenId(null); };
    const key = (e) => { if (e.key === 'Escape') { setOpenId(null); root.current?.querySelector('button')?.focus(); } };
    document.addEventListener('pointerdown', down); document.addEventListener('keydown', key);
    return () => { document.removeEventListener('pointerdown', down); document.removeEventListener('keydown', key); };
  }, [open, setOpenId]);

  const nav = (e) => {
    if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
    if (e.target.tagName === 'INPUT') return; // a focused slider uses its own arrow keys; Tab leaves it
    const items = [...panel.current.querySelectorAll('[role^="menuitem"]:not(:disabled), input[type="range"]')];
    const i = items.indexOf(document.activeElement);
    items[(i + (e.key === 'ArrowDown' ? 1 : -1) + items.length) % items.length]?.focus();
    e.preventDefault();
  };
  return (
    <div ref={root} className={`relative ${className}`}>
      <button type="button" title={title || label} aria-haspopup="menu" aria-expanded={open}
        onClick={() => setOpenId(open ? null : id)} className={`tb ${open ? 'bg-ink/[.09]' : ''} ${label ? 'px-2' : ''}`}>
        {icon && <i className={`pi ${icon} text-[13px]`} />}{glyph}
        {label && <span>{label}</span>}
        <i className="pi pi-chevron-down text-[8px] opacity-60" />
      </button>
      {open && (
        <div ref={panel} role="menu" onKeyDown={nav} style={panelStyle}
          className={`menu-pop absolute z-50 overflow-hidden rounded-md border border-line bg-paper py-1 shadow-lg ${anchorBottom ? (alignEnd ? PLACE_END : PLACE)[eff].replace('top-0', 'bottom-0') : (alignEnd ? PLACE_END : PLACE)[eff]} ${panelClass}`}>
          {typeof children === 'function' ? children(() => setOpenId(null)) : children}
        </div>
      )}
    </div>
  );
}
