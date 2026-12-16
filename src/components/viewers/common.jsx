import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import ToolButton from '../ToolButton.jsx';

export { ToolButton };
/** Renders viewer-specific controls inside the application toolbar (the slot lives in ApplicationToolbar). */
export const ViewerControls = ({ slot, children }) => (slot ? createPortal(children, slot) : null);

export const errText = (e) => (e && (e.message || String(e))) || 'Unknown error';
export function Notice({ text, error }) {
  return (
    <div className="flex h-full items-center justify-center bg-white p-8 text-center">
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
export const Label = ({ children }) => <span className="px-1 text-[11px] tabular-nums text-mute">{children}</span>;
