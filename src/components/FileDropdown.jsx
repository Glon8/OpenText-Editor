import { useState } from 'react';
import Dropdown from './Dropdown.jsx';
import { shortcutLabel } from '../config/shortcuts.js';
import { useT } from '../lib/settings.jsx';

// Fixed menu structure: entries are not draggable and keep this order.
export default function FileDropdown({ recent, onOpenRecent, actions, canSave, ...dd }) {
  const t = useT(), [recentOpen, setRecentOpen] = useState(false);
  const ITEMS = [
    { id: 'new', label: t('file.new'), icon: 'pi-file', hint: shortcutLabel('new'), run: actions.newFile },
    { id: 'load', label: t('file.load'), icon: 'pi-folder-open', hint: shortcutLabel('load'), run: actions.loadFile },
    { id: 'save', label: t('file.save'), icon: 'pi-save', hint: shortcutLabel('save'), run: actions.saveFile, disabled: !canSave },
    { id: 'saveAs', label: t('file.saveAs'), icon: 'pi-file-export', hint: shortcutLabel('saveAs'), run: actions.saveAs, disabled: !canSave },
    { id: 'recent', label: t('file.recent'), icon: 'pi-history' },
    { id: 'exit', label: t('file.exit'), icon: 'pi-sign-out', run: actions.exit },
  ];
  return (
    <Dropdown {...dd} id="file" label={t('menu.file')} panelClass="min-w-60">
      {(close) => ITEMS.map((it) => (
        <div key={it.id}>
          <button role="menuitem" type="button" disabled={it.disabled} className="mi"
            onClick={() => (it.id === 'recent' ? setRecentOpen((o) => !o) : (close(), it.run()))}>
            <i className={`pi ${it.icon} w-4 text-mute`} aria-hidden />
            <span className="flex-1">{it.label}</span>
            {it.hint && <span className="text-[11px] text-mute">{it.hint}</span>}
            {it.id === 'recent' && <i className={`pi pi-chevron-${recentOpen ? 'up' : 'down'} text-[9px]`} aria-hidden />}
          </button>
          {it.id === 'recent' && recentOpen && (
            <div className="border-y border-line bg-chrome/60 py-0.5">
              {recent.length === 0 && <p className="px-9 py-1.5 text-xs text-mute">{t('file.noRecent')}</p>}
              {recent.map((r) => (
                <button key={r.name} role="menuitem" type="button" className="mi pl-9" onClick={() => { close(); onOpenRecent(r); }}>
                  <i className="pi pi-file text-[11px] text-mute" aria-hidden /><span className="truncate">{r.name}</span>
                </button>
              ))}
            </div>
          )}
        </div>
      ))}
    </Dropdown>
  );
}
