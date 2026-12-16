import ToolButton from './ToolButton.jsx';
import { useT } from '../lib/settings.jsx';
const MODES = [{ id: 'markdown', icon: 'pi-pencil' }, { id: 'plain', icon: 'pi-align-left' }, { id: 'split', icon: 'pi-objects-column' }];
export default function EditorModeSwitcher({ current, available = [], onChange, vertical }) {
  const t = useT();
  return (
    <div role="group" aria-label={t('mode.group')} className={`flex ${vertical ? 'justify-between' : ''} gap-0.5 rounded-md bg-ink/[.05] p-0.5`}>
      {MODES.map((m) => (
        <ToolButton key={m.id} icon={m.icon} active={current === m.id} onClick={() => onChange(m.id)}
          disabled={!available.includes(m.id)} title={t(`mode.${m.id}.title`)}>
          {!vertical && <span className="text-xs">{t(`mode.${m.id}`)}</span>}
        </ToolButton>
      ))}
    </div>
  );
}
