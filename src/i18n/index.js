import en from './en.js';
import ru from './ru.js';
const DICTS = { en, ru };
/** Falls back to English, then to the key itself, so a missing string never breaks the UI. */
export function translate(lang, key, vars) {
  const s = DICTS[lang]?.[key] ?? en[key] ?? key;
  return vars ? s.replace(/\{(\w+)\}/g, (_, k) => (vars[k] ?? `{${k}}`)) : s;
}
export const DICTIONARIES = DICTS;
