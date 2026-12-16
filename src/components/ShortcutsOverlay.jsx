import Overlay from './Overlay.jsx';
import { SHORTCUT_GROUPS, formatKeys } from '../config/shortcuts.js';

const Kbd = ({ children }) => <kbd className="rounded border border-line bg-chrome px-1.5 py-0.5 font-mono text-[11px] text-ink">{children}</kbd>;

export default function ShortcutsOverlay({ onClose }) {
  return (
    <Overlay title="Keyboard Shortcuts" onClose={onClose} width="max-w-3xl">
      <div className="space-y-5">
        {SHORTCUT_GROUPS.map((g) => (
          <section key={g.id} aria-label={g.title}>
            <h3 className="mb-1.5 text-[11px] font-semibold uppercase tracking-wide text-accent">{g.title}</h3>
            {g.rows.length === 0 ? <p className="text-mute">{g.empty}</p> : (
              <table className="w-full border-collapse text-left">
                <thead><tr className="text-[11px] text-mute"><th className="w-40 pb-1 font-medium">Action</th><th className="w-56 pb-1 font-medium">Shortcut</th><th className="pb-1 font-medium">Description</th></tr></thead>
                <tbody>
                  {g.rows.map((r) => (
                    <tr key={r.action} className="border-t border-line align-top">
                      <td className="py-1.5 pr-3 font-medium">{r.action}</td>
                      <td className="py-1.5 pr-3"><span className="flex flex-wrap items-center gap-1">{formatKeys(r).map((k, i) => <span key={i} className="flex items-center gap-1">{i > 0 && <span className="text-mute">+</span>}<Kbd>{k}</Kbd></span>)}</span></td>
                      <td className="py-1.5 text-mute">{r.desc}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </section>
        ))}
      </div>
    </Overlay>
  );
}
