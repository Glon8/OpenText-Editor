import Dropdown from './Dropdown.jsx';
import { FONT_DEFAULT, FONT_MAX, FONT_MIN, FONT_STEP, LANGUAGES, useSettings, useT } from '../lib/settings.jsx';
import { shortcutLabel } from '../config/shortcuts.js';

const Section = ({ label, first, children }) => (
  <div className={first ? '' : 'mt-1 border-t border-line pt-1'}>
    <div className="px-3 pb-0.5 pt-1.5 text-[11px] font-semibold uppercase tracking-wide text-mute">{label}</div>
    {children}
  </div>
);
const Check = ({ on }) => (on ? <i className="pi pi-check text-xs text-accent" aria-hidden /> : <span className="w-3" />);

// Visual switches. The button carrying them is role=menuitemcheckbox, so keyboard and screen readers get on/off state.
const Knob = ({ on }) => <span className={`absolute left-0.5 top-0.5 h-4 w-4 rounded-full bg-white shadow transition-transform ${on ? 'translate-x-4' : ''}`} />;
const Switch = ({ on }) => (
  <span aria-hidden className={`relative inline-block h-5 w-9 shrink-0 rounded-full transition-colors ${on ? 'bg-accent' : 'bg-ink/25'}`}><Knob on={on} /></span>
);
// Two-sided switch: the highlighted half is the active language.
const LangSwitch = ({ ru }) => (
  <span aria-hidden className="relative grid h-6 w-[4.25rem] shrink-0 grid-cols-2 rounded-full bg-ink/15 text-[10px] font-semibold">
    <span className={`absolute bottom-0.5 left-0.5 top-0.5 w-[calc(50%-2px)] rounded-full bg-accent transition-transform ${ru ? 'translate-x-full' : ''}`} />
    <span className={`relative z-10 flex items-center justify-center ${ru ? 'text-mute' : 'text-white'}`}>EN</span>
    <span className={`relative z-10 flex items-center justify-center ${ru ? 'text-white' : 'text-mute'}`}>RU</span>
  </span>
);

export default function OptionsDropdown(props) {
  const t = useT(), s = useSettings();
  const dark = s.theme === 'dark', ru = s.lang === 'ru';
  const langName = LANGUAGES.find((l) => l.id === s.lang)?.name;
  return (
    <Dropdown {...props} id="options" label={t('menu.options')} panelClass="min-w-64">
      {(close) => (<>
        <Section first label={t('opt.appearance')}>
          <button role="menuitemcheckbox" aria-checked={dark} type="button" className="mi" title={`${t('opt.dark')} (${shortcutLabel('theme')})`} onClick={s.toggleTheme}>
            <i className={`pi ${dark ? 'pi-moon' : 'pi-sun'} w-4 text-mute`} aria-hidden /><span className="flex-1">{t('opt.dark')}</span><Switch on={dark} />
          </button>
          <div className="px-3 pb-2 pt-1.5">
            <div className="flex items-center justify-between gap-2">
              <label htmlFor="font-scale" className="text-[13px]">{t('opt.fontSize')}</label>
              <div className="flex items-center gap-1">
                <output htmlFor="font-scale" className="inline-flex h-6 min-w-14 items-center justify-center rounded border border-line bg-soft px-2 text-xs font-medium tabular-nums">{s.fontScale}%</output>
                <button role="menuitem" type="button" className="tb h-6 min-w-6 px-0" title={`${t('opt.fontReset')} (${shortcutLabel('fontReset')})`} aria-label={t('opt.fontReset')}
                  disabled={s.fontScale === FONT_DEFAULT} onClick={s.resetFont}><i className="pi pi-undo text-[11px]" aria-hidden /></button>
              </div>
            </div>
            <input id="font-scale" type="range" min={FONT_MIN} max={FONT_MAX} step={FONT_STEP} value={s.fontScale} aria-valuetext={`${s.fontScale}%`}
              onChange={(e) => s.setFontScale(e.target.value)} className="mt-2 block h-4 w-full cursor-pointer accent-accent" />
          </div>
        </Section>
        <Section label={t('opt.section.prefs')}>
          <button role="menuitemcheckbox" aria-checked={ru} type="button" className="mi" title={t('opt.langTitle', { name: langName })}
            onClick={() => s.setLang(ru ? 'en' : 'ru')}>
            <i className="pi pi-language w-4 text-mute" aria-hidden /><span className="flex-1">{t('opt.language')}</span><LangSwitch ru={ru} />
          </button>
        </Section>
        <Section label={t('opt.section.display')}>
          <button role="menuitemcheckbox" aria-checked={s.showStatus} type="button" className="mi" onClick={() => { s.setShowStatus(!s.showStatus); close(); }}>
            <i className="pi pi-minus w-4 text-mute" aria-hidden /><span className="flex-1">{t('opt.statusBar')}</span><Check on={s.showStatus} />
          </button>
        </Section>
      </>)}
    </Dropdown>
  );
}
