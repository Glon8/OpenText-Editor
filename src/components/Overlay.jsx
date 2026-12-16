import { useEffect, useRef } from 'react';
import { useT } from '../lib/settings.jsx';

/** Modal layer above the app. Closes on backdrop click, the X button, or Escape. Never touches document state. */
export default function Overlay({ title, onClose, children, width = 'max-w-2xl' }) {
  const t = useT(), closeBtn = useRef(null), onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;
  useEffect(() => {
    const prev = document.activeElement;
    closeBtn.current?.focus();
    const key = (e) => { if (e.key === 'Escape') { e.stopPropagation(); onCloseRef.current(); } };
    document.addEventListener('keydown', key);
    return () => { document.removeEventListener('keydown', key); if (prev?.isConnected) prev.focus?.(); };
  }, []);
  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/50 p-4"
      onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div role="dialog" aria-modal="true" aria-label={title} className={`menu-pop flex max-h-[85vh] w-full ${width} flex-col rounded-lg border border-line bg-paper shadow-2xl`}>
        <header className="flex shrink-0 items-center justify-between border-b border-line py-2 pl-5 pr-2.5">
          <h2 className="text-sm font-semibold">{title}</h2>
          <button ref={closeBtn} type="button" title={t('ov.close')} aria-label={t('ov.close')} onClick={onClose} className="tb"><i className="pi pi-times text-xs" aria-hidden /></button>
        </header>
        <div className="overflow-y-auto px-5 py-4 text-[13px]">{children}</div>
      </div>
    </div>
  );
}
