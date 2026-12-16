import Dropdown from './Dropdown.jsx';
export const POSITIONS = [
  { id: 'left', label: 'Sticky left', icon: 'pi-arrow-left' },
  { id: 'right', label: 'Sticky right', icon: 'pi-arrow-right' },
  { id: 'top', label: 'Sticky top', icon: 'pi-arrow-up' },
  { id: 'bottom', label: 'Sticky bottom', icon: 'pi-arrow-down' },
  { id: 'floating', label: 'Floating (draggable)', icon: 'pi-arrows-alt' },
];
export default function ToolbarPositionController({ position, onChange, anchorBottom, ...dd }) {
  const cur = POSITIONS.find((p) => p.id === position);
  return (
    <Dropdown {...dd} anchorBottom={anchorBottom} id="position" icon={cur.icon} alignEnd title={`Toolbar position: ${cur.label}`} panelClass="min-w-52">
      {(close) => POSITIONS.map((p) => (
        <button key={p.id} role="menuitem" type="button" className="mi" onClick={() => { close(); onChange(p.id); }}>
          <i className={`pi ${p.icon} w-4 text-mute`} aria-hidden /><span className="flex-1">{p.label}</span>
          {p.id === position && <i className="pi pi-check text-xs text-accent" aria-hidden />}
        </button>
      ))}
    </Dropdown>
  );
}
