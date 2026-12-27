import { createContext, useCallback, useContext, useEffect, useMemo } from 'react';
import usePersistentState from './usePersistentState.js';
import { translate } from '../i18n/index.js';

export const FONT_MIN = 25, FONT_MAX = 200, FONT_STEP = 25, FONT_DEFAULT = 100;
// shown in their own language
export const LANGUAGES = [
  { id: 'en', name: 'English' },
  { id: 'ru', name: 'Русский' }
];

const clamp = (v) => Math.max(FONT_MIN, Math.min(FONT_MAX, v));
const noop = () => { };

const DEFAULTS = {
  theme: 'light',
  lang: 'en',
  showStatus: true,
  fontScale: FONT_DEFAULT,
  setTheme: noop,
  toggleTheme: noop,
  setLang: noop,
  setShowStatus: noop,
  stepFont: noop,
  resetFont: noop,
  setFontScale: noop
};

const Ctx = createContext(DEFAULTS);

/** Application preferences. Each persists in localStorage; invalid stored values fall back to the defaults. */
export function SettingsProvider({ children }) {
  const [theme0, setTheme] = usePersistentState('settings.theme', 'light');
  const [lang0, setLang] = usePersistentState('settings.lang', 'en'); // never auto-detected from the OS
  const [showStatus0, setShowStatus] = usePersistentState('settings.statusBar', true);
  const [font0, setFont] = usePersistentState('settings.fontScale', FONT_DEFAULT);
  const theme = theme0 === 'dark' ? 'dark' : 'light';
  const lang = LANGUAGES.some((l) => l.id === lang0) ? lang0 : 'en';
  const showStatus = showStatus0 !== false;
  const fontScale = Number.isFinite(font0) ? clamp(font0) : FONT_DEFAULT;

  useEffect(() => {
    const el = document.documentElement;
    el.classList.toggle('dark', theme === 'dark');
    el.lang = lang;
  }, [theme, lang]);

  const value = useMemo(() => ({
    theme, lang, showStatus, fontScale, setTheme, setLang, setShowStatus,
    toggleTheme: () => setTheme((t) => (t === 'dark' ? 'light' : 'dark')),
    stepFont: (dir) => setFont((f) => clamp((Number.isFinite(f) ? f : FONT_DEFAULT) + dir * FONT_STEP)),
    resetFont: () => setFont(FONT_DEFAULT),
    setFontScale: (v) => setFont(clamp(Number(v) || FONT_DEFAULT)),
  }), [theme, lang, showStatus, fontScale, setTheme, setLang, setShowStatus, setFont]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export const useSettings = () => useContext(Ctx);
/** Translation function for the current language: t('key', { var }). */
export function useT() {
  const { lang } = useSettings();
  return useCallback((key, vars) => translate(lang, key, vars), [lang]);
}
