import Dropdown from './Dropdown.jsx';
import { FONT_DEFAULT, FONT_MAX, FONT_MIN, LANGUAGES, useSettings, useT } from '../lib/settings.jsx';
import { shortcutLabel } from '../config/shortcuts.js';

const Heading = ({ children, hint }) => (
  <div className="flex items-center justify-between px-3 pb-0.5 pt-2 text-[11px] font-semibold uppercase tracking-wide text-mute">
    <span>{children}</span>{hint && <span className="font-normal normal-case tracking-normal">{hint}</span>}
  </div>
);
const Check = ({ on }) => (on ? <i className="pi pi-check text-xs text-accent" aria-hidden /> : <span className="w-3" />);

export default function OptionsDropdown(props) {
  const t = useT(), s = useSettings();
  const choose = (close, fn) => () => { fn(); close(); };
  return (
    <Dropdown {...props} id="options" label={t('menu.options')} panelClass="min-w-64">
      {(close) => (<>
        <Heading hint={shortcutLabel('theme')}>{t('opt.appearance')}</Heading>
        {[['light', 'pi-sun'], ['dark', 'pi-moon']].map(([id, icon]) => (
          <button key={id} role="menuitemradio" aria-checked={s.theme === id} type="button" className="mi" onClick={choose(close, () => s.setTheme(id))}>
            <i className={`pi ${icon} w-4 text-mute`} aria-hidden /><span className="flex-1">{t(`opt.${id}`)}</span><Check on={s.theme === id} />
          </button>
        ))}
        <Heading>{t('opt.language')}</Heading>
        {LANGUAGES.map((l) => (
          <button key={l.id} role="menuitemradio" aria-checked={s.lang === l.id} type="button" className="mi" onClick={choose(close, () => s.setLang(l.id))}>
            <i className="pi pi-language w-4 text-mute" aria-hidden /><span className="flex-1">{l.name}</span><Check on={s.lang === l.id} />
          </button>
        ))}
        <Heading>{t('opt.statusBar')}</Heading>
        <button role="menuitemcheckbox" aria-checked={s.showStatus} type="button" className="mi" onClick={choose(close, () => s.setShowStatus(!s.showStatus))}>
          <i className="pi pi-minus w-4 text-mute" aria-hidden /><span className="flex-1">{t('opt.statusBar')}</span><Check on={s.showStatus} />
        </button>
        <Heading>{t('opt.fontSize')}</Heading>
        <div className="flex items-center justify-between gap-1 px-3 pb-1.5 pt-0.5">
          <div className="flex items-center gap-0.5">
            <button role="menuitem" type="button" className="tb" title={`${t('opt.fontDecrease')} (${shortcutLabel('fontDown')})`} aria-label={t('opt.fontDecrease')}
              disabled={s.fontScale <= FONT_MIN} onClick={s.stepFont.bind(null, -1)}><i className="pi pi-minus text-[11px]" aria-hidden /></button>
            <span className="inline-flex h-7 w-14 items-center justify-center text-[13px] tabular-nums" aria-live="polite">{s.fontScale}%</span>
            <button role="menuitem" type="button" className="tb" title={`${t('opt.fontIncrease')} (${shortcutLabel('fontUp')})`} aria-label={t('opt.fontIncrease')}
              disabled={s.fontScale >= FONT_MAX} onClick={s.stepFont.bind(null, 1)}><i className="pi pi-plus text-[11px]" aria-hidden /></button>
          </div>
          <button role="menuitem" type="button" className="tb" title={`${t('opt.fontReset')} (${shortcutLabel('fontReset')})`} aria-label={t('opt.fontReset')}
            disabled={s.fontScale === FONT_DEFAULT} onClick={s.resetFont}><i className="pi pi-undo text-[11px]" aria-hidden /></button>
        </div>
      </>)}
    </Dropdown>
  );
}
