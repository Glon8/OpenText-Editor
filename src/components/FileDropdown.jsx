import { useState } from 'react';
import Dropdown from './Dropdown.jsx';

export default function FileDropdown({ order, onReorder, recent, onOpenRecent, actions, canSave, ...dd }) {
  const [drag, setDrag] = useState(null), [over, setOver] = useState(null), [recentOpen, setRecentOpen] = useState(false);
  const ITEMS = {
    new: { label: 'New file', icon: 'pi-file', hint: 'Ctrl+Alt+N', run: actions.newFile },
    load: { label: 'Load file…', icon: 'pi-folder-open', hint: 'Ctrl+O', run: actions.loadFile },
    save: { label: 'Save file', icon: 'pi-save', hint: 'Ctrl+S', run: actions.saveFile, disabled: !canSave },
    saveAs: { label: 'Save as…', icon: 'pi-file-export', hint: 'Ctrl+Shift+S', run: actions.saveAs, disabled: !canSave },
    recent: { label: 'Last opened files', icon: 'pi-history' },
  };
  const move = (from, to) => {
    if (from === to || to < 0 || to >= order.length) return;
    const next = [...order]; next.splice(to, 0, next.splice(from, 1)[0]); onReorder(next);
  };
  const drop = (to) => { if (drag != null) move(order.indexOf(drag), order.indexOf(to)); setDrag(null); setOver(null); };

  return (
    <Dropdown {...dd} id="file" label="File" panelClass="min-w-64">
      {(close) => order.map((id, i) => {
        const it = ITEMS[id];
        return (
          <div key={id} draggable onDragStart={(e) => { setDrag(id); e.dataTransfer.effectAllowed = 'move'; e.dataTransfer.setData('text/plain', id); }}
            onDragOver={(e) => { e.preventDefault(); setOver(id); }} onDrop={(e) => { e.preventDefault(); drop(id); }}
            onDragEnd={() => { setDrag(null); setOver(null); }}
            className={`transition-opacity ${drag === id ? 'opacity-40' : ''} ${over === id && drag && drag !== id ? 'shadow-[inset_0_2px_0_0_theme(colors.accent)]' : ''}`}>
            <button role="menuitem" type="button" disabled={it.disabled} title="Drag to reorder (Alt+Up / Alt+Down)"
              onKeyDown={(e) => { if (e.altKey && (e.key === 'ArrowUp' || e.key === 'ArrowDown')) { e.preventDefault(); e.stopPropagation(); move(i, i + (e.key === 'ArrowUp' ? -1 : 1)); } }}
              onClick={() => (id === 'recent' ? setRecentOpen((o) => !o) : (close(), it.run()))}
              className="mi cursor-grab active:cursor-grabbing">
              <i className="pi pi-ellipsis-v text-[10px] text-mute/60" aria-hidden />
              <i className={`pi ${it.icon} w-4 text-mute`} aria-hidden />
              <span className="flex-1">{it.label}</span>
              {it.hint && <span className="text-[11px] text-mute">{it.hint}</span>}
              {id === 'recent' && <i className={`pi pi-chevron-${recentOpen ? 'up' : 'down'} text-[9px]`} aria-hidden />}
            </button>
            {id === 'recent' && recentOpen && (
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
        );
      })}
    </Dropdown>
  );
}
