import { useEffect, useRef } from 'react';

const PLACE = { below: 'top-full left-0 mt-1', above: 'bottom-full left-0 mb-1', right: 'left-full top-0 ml-1', left: 'right-full top-0 mr-1' };
const PLACE_END = { below: 'top-full right-0 mt-1', above: 'bottom-full right-0 mb-1', right: 'left-full top-0 ml-1', left: 'right-full top-0 mr-1' };

export default function Dropdown({ id, openId, setOpenId, placement = 'below', alignEnd = false, anchorBottom = false, icon, label, title, glyph, className = '', children, panelClass = 'min-w-52' }) {
  const open = openId === id, root = useRef(null), panel = useRef(null);
  useEffect(() => {
    if (!open) return;
    panel.current?.querySelector('[role="menuitem"]:not(:disabled)')?.focus();
    const down = (e) => { if (!root.current?.contains(e.target)) setOpenId(null); };
    const key = (e) => { if (e.key === 'Escape') { setOpenId(null); root.current?.querySelector('button')?.focus(); } };
    document.addEventListener('pointerdown', down); document.addEventListener('keydown', key);
    return () => { document.removeEventListener('pointerdown', down); document.removeEventListener('keydown', key); };
  }, [open, setOpenId]);

  const nav = (e) => {
    if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
    const items = [...panel.current.querySelectorAll('[role="menuitem"]:not(:disabled)')];
    const i = items.indexOf(document.activeElement);
    items[(i + (e.key === 'ArrowDown' ? 1 : -1) + items.length) % items.length]?.focus();
    e.preventDefault();
  };
  return (
    <div ref={root} className={`relative ${className}`}>
      <button type="button" title={title || label} aria-haspopup="menu" aria-expanded={open}
        onClick={() => setOpenId(open ? null : id)} className={`tb ${open ? 'bg-black/[.09]' : ''} ${label ? 'px-2' : ''}`}>
        {icon && <i className={`pi ${icon} text-[13px]`} />}{glyph}
        {label && <span>{label}</span>}
        <i className="pi pi-chevron-down text-[8px] opacity-60" />
      </button>
      {open && (
        <div ref={panel} role="menu" onKeyDown={nav}
          className={`menu-pop absolute z-50 overflow-hidden rounded-md border border-line bg-white py-1 shadow-lg ${anchorBottom ? (alignEnd ? PLACE_END : PLACE)[placement].replace('top-0', 'bottom-0') : (alignEnd ? PLACE_END : PLACE)[placement]} ${panelClass}`}>
          {typeof children === 'function' ? children(() => setOpenId(null)) : children}
        </div>
      )}
    </div>
  );
}
