import Overlay from './Overlay.jsx';
import { CATEGORIES, formatKeys, shortcutsFor } from '../config/shortcuts.js';
import { useT } from '../lib/settings.jsx';

const Kbd = ({ children }) => <kbd className="rounded border border-line bg-chrome px-1.5 py-0.5 font-mono text-[11px] text-ink">{children}</kbd>;

// Rows come from the shared shortcut definitions (the same ones that drive the real key handling).
export default function ShortcutsOverlay({ onClose }) {
  const t = useT();
  return (
    <Overlay title={t('sc.title')} onClose={onClose} width="max-w-3xl">
      <div className="space-y-5">
        {CATEGORIES.map((cat) => {
          const rows = shortcutsFor(cat);
          return (
            <section key={cat} aria-label={t(`sc.cat.${cat}`)}>
              <h3 className="mb-1.5 text-[11px] font-semibold uppercase tracking-wide text-accent">{t(`sc.cat.${cat}`)}</h3>
              {rows.length === 0 ? <p className="text-mute">{t(`sc.${cat}.empty`)}</p> : (
                <table className="w-full border-collapse text-left">
                  <thead><tr className="text-[11px] text-mute"><th className="w-44 pb-1 font-medium">{t('sc.action')}</th><th className="w-56 pb-1 font-medium">{t('sc.shortcut')}</th><th className="pb-1 font-medium">{t('sc.description')}</th></tr></thead>
                  <tbody>
                    {rows.map((r) => (
                      <tr key={r.id} className="border-t border-line align-top">
                        <td className="py-1.5 pr-3 font-medium">{t(`sc.${r.id}.name`)}</td>
                        <td className="py-1.5 pr-3"><span className="flex flex-wrap items-center gap-1">{formatKeys(r).map((k, i) => <span key={i} className="flex items-center gap-1">{i > 0 && <span className="text-mute">+</span>}<Kbd>{k}</Kbd></span>)}</span></td>
                        <td className="py-1.5 text-mute">{t(`sc.${r.id}.desc`)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </section>
          );
        })}
      </div>
    </Overlay>
  );
}
