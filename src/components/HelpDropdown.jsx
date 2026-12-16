import Dropdown from './Dropdown.jsx';
import { GITHUB_URL } from '../config/app.js';
import { openExternal } from '../fs/external.js';
import { useT } from '../lib/settings.jsx';

export default function HelpDropdown({ onAbout, onShortcuts, ...dd }) {
  const t = useT();
  const item = (icon, label, run, close, trailing) => (
    <button role="menuitem" type="button" className="mi" onClick={() => { close(); run(); }}>
      <i className={`pi ${icon} w-4 text-mute`} aria-hidden /><span className="flex-1">{label}</span>{trailing}
    </button>
  );
  return (
    <Dropdown {...dd} id="help" label={t('menu.help')} panelClass="min-w-56">
      {(close) => (<>
        {item('pi-info-circle', t('help.about'), onAbout, close)}
        {item('pi-key', t('help.shortcuts'), onShortcuts, close)}
        {item('pi-github', t('help.github'), () => openExternal(GITHUB_URL), close, <i className="pi pi-external-link text-[10px] text-mute" aria-hidden />)}
      </>)}
    </Dropdown>
  );
}
