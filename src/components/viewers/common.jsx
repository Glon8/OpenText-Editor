import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import ToolButton from '../ToolButton.jsx';

export { ToolButton };
/** Renders viewer-specific controls inside the application toolbar (the slot lives in ApplicationToolbar). */
export const ViewerControls = ({ slot, children }) => (slot ? createPortal(children, slot) : null);

export const errText = (e) => (e && (e.message || String(e))) || 'Unknown error';
/** Our own errors carry an i18n key; library errors keep their (technical) message. */
export const errMsg = (e, t) => (e?.key ? t(e.key) : errText(e));
export function Notice({ text, error }) {
  return (
    <div className="flex h-full items-center justify-center bg-paper p-8 text-center">
      <p className={`max-w-md text-sm ${error ? 'text-red-700' : 'text-mute'}`} role={error ? 'alert' : 'status'}>
        {error && <i className="pi pi-exclamation-triangle mr-2" aria-hidden />}{text}
      </p>
    </div>
  );
}

/** Runs async work after the first paint so large parses don't block showing the loading state. */
export function useAsync(fn, deps) {
  const [s, setS] = useState({ loading: true, error: null, data: null });
  useEffect(() => {
    let dead = false;
    setS({ loading: true, error: null, data: null });
    new Promise((r) => setTimeout(r, 0)).then(() => fn(() => dead))
      .then((data) => !dead && setS({ loading: false, error: null, data }), (error) => !dead && setS({ loading: false, error, data: null }));
    return () => { dead = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
  return s;
}
export const Label = ({ children, className = '' }) => (
  <span className={`inline-flex h-7 min-w-7 items-center justify-center px-1 text-center text-[11px] leading-none tabular-nums text-mute ${className}`}>{children}</span>
);
// Vertical toolbar only: the slot gets `data-v` and lays controls out in two columns. `vo(n, span)` sets the
// row order (and optionally spans both columns). Horizontal and floating layouts ignore these classes.
const ORDER = {
  1: '[[data-v]_&]:order-1', 2: '[[data-v]_&]:order-2', 3: '[[data-v]_&]:order-3', 4: '[[data-v]_&]:order-4', 5: '[[data-v]_&]:order-5',
  6: '[[data-v]_&]:order-6', 7: '[[data-v]_&]:order-7', 8: '[[data-v]_&]:order-8', 9: '[[data-v]_&]:order-9', 10: '[[data-v]_&]:order-10',
};
export const vo = (n, span = false) => `${ORDER[n]} ${span ? '[[data-v]_&]:col-span-2' : ''}`;
