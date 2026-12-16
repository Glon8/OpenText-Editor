import { useState } from 'react';
import Dropdown from './Dropdown.jsx';

// Fixed menu structure: entries are not draggable and keep this order.
export default function FileDropdown({ recent, onOpenRecent, actions, canSave, ...dd }) {
  const [recentOpen, setRecentOpen] = useState(false);
  const ITEMS = [
    { id: 'new', label: 'New File', icon: 'pi-file', hint: 'Ctrl+Alt+N', run: actions.newFile },
    { id: 'load', label: 'Load File', icon: 'pi-folder-open', hint: 'Ctrl+O', run: actions.loadFile },
    { id: 'save', label: 'Save File', icon: 'pi-save', hint: 'Ctrl+S', run: actions.saveFile, disabled: !canSave },
    { id: 'saveAs', label: 'Save As...', icon: 'pi-file-export', hint: 'Ctrl+Shift+S', run: actions.saveAs, disabled: !canSave },
    { id: 'recent', label: 'Last Opened', icon: 'pi-history' },
  ];
  return (
    <Dropdown {...dd} id="file" label="File" panelClass="min-w-60">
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
              {recent.length === 0 && <p className="px-9 py-1.5 text-xs text-mute">No files opened this session.</p>}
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
