import Dropdown from './Dropdown.jsx';
import { useT } from '../lib/settings.jsx';
export const POSITIONS = [
  { id: 'left', icon: 'pi-arrow-left' }, { id: 'right', icon: 'pi-arrow-right' }, { id: 'top', icon: 'pi-arrow-up' },
  { id: 'bottom', icon: 'pi-arrow-down' }, { id: 'floating', icon: 'pi-arrows-alt' },
];
export default function ToolbarPositionController({ position, onChange, anchorBottom, ...dd }) {
  const t = useT(), cur = POSITIONS.find((p) => p.id === position);
  return (
    <Dropdown {...dd} anchorBottom={anchorBottom} id="position" icon={cur.icon} alignEnd title={t('pos.title', { name: t(`pos.${cur.id}`) })} panelClass="min-w-52">
      {(close) => POSITIONS.map((p) => (
        <button key={p.id} role="menuitem" type="button" className="mi" onClick={() => { close(); onChange(p.id); }}>
          <i className={`pi ${p.icon} w-4 text-mute`} aria-hidden /><span className="flex-1">{t(`pos.${p.id}`)}</span>
          {p.id === position && <i className="pi pi-check text-xs text-accent" aria-hidden />}
        </button>
      ))}
    </Dropdown>
  );
}
