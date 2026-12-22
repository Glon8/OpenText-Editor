// Single source of truth for key bindings. Consumers:
//  - App.jsx global handler (entries with `global`)
//  - editors via MD_KEYS (`md`) and EDIT_KEYS (`edit`), using the CodeMirror key string in `cm`
//  - the Help > Keyboard Shortcuts overlay (every entry; names/descriptions come from the i18n dictionaries as sc.<id>.name / .desc)
// Entries without `global`/`cm` document bindings that already exist in the browser or CodeMirror's built-in keymaps.
// 'Mod' = Ctrl (Windows/Linux) or Cmd (macOS). `mac` overrides the displayed keys where CodeMirror binds differently.
const S = (id, cat, keys, extra = {}) => ({ id, cat, keys, ...extra });
const BOTH = ['text', 'code'];

export const SHORTCUTS = [
  S('new', 'general', ['Mod', 'Alt', 'N'], { global: { code: 'KeyN', alt: true } }),
  S('load', 'general', ['Mod', 'O'], { global: { code: 'KeyO' } }),
  S('save', 'general', ['Mod', 'S'], { global: { code: 'KeyS' } }),
  S('saveAs', 'general', ['Mod', 'Shift', 'S'], { global: { code: 'KeyS', shift: true } }),
  // Ctrl+M is taken by CodeMirror (tab-focus mode), so the theme toggle uses Ctrl+Alt+M.
  S('theme', 'general', ['Mod', 'Alt', 'M'], { global: { code: 'KeyM', alt: true } }),
  S('fontUp', 'general', ['Mod', '+'], { global: { codes: ['Equal', 'NumpadAdd'], anyShift: true } }),
  S('fontDown', 'general', ['Mod', '-'], { global: { codes: ['Minus', 'NumpadSubtract'], anyShift: true } }),
  S('fontReset', 'general', ['Mod', '0'], { global: { codes: ['Digit0', 'Numpad0'] } }),
  S('close', 'general', ['Esc']),
  S('menuNav', 'general', ['↑ / ↓']),
  S('moveToolbar', 'general', ['Arrow keys']),

  S('bold', 'text', ['Mod', 'B'], { cm: 'Mod-b', md: 'bold' }),
  S('italic', 'text', ['Mod', 'I'], { cm: 'Mod-i', md: 'italic' }),
  S('link', 'text', ['Mod', 'K'], { cm: 'Mod-k', md: 'link' }),
  S('undo', BOTH, ['Mod', 'Z']),
  S('redo', BOTH, ['Mod', 'Y'], { mac: ['Cmd', 'Shift', 'Z'] }),
  S('find', [...BOTH, 'preview'], ['Mod', 'F']),
  S('findNav', 'preview', ['Enter / Shift+Enter']),
  S('clipboard', BOTH, ['Mod', 'C / X / V']),
  S('selectAll', BOTH, ['Mod', 'A']),
  S('dateTime', BOTH, ['Shift', 'Alt', 'D'], { cm: 'Shift-Alt-d', edit: 'dateTime' }),
  S('listContinue', 'text', ['Enter']),
  S('splitResize', 'text', ['← / →']),

  S('commentLine', 'code', ['Mod', '/']),
  S('commentBlock', 'code', ['Alt', 'A'], { mac: ['Ctrl', 'A'] }),
  S('indent', 'code', ['Tab', 'Shift+Tab']),
  S('indentLine', 'code', ['Mod', ']']),
  S('moveLine', 'code', ['Alt', '↑ / ↓']),
  S('copyLine', 'code', ['Shift', 'Alt', '↑ / ↓']),
  S('deleteLine', 'code', ['Shift', 'Mod', 'K']),

  // PowerPoint viewer: built-in keys of the slide viewer, active while the slides have focus.
  S('pptxNext', 'preview', ['→ / ↓ / PgDn / Space']),
  S('pptxPrev', 'preview', ['← / ↑ / PgUp']),
  S('pptxEnds', 'preview', ['Home / End']),
  S('pptxFullscreen', 'preview', ['F']),
];

export const CATEGORIES = ['general', 'text', 'code', 'preview'];
export const shortcutsFor = (cat) => SHORTCUTS.filter((s) => [].concat(s.cat).includes(cat));

const isMac = () => typeof navigator !== 'undefined' && /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent || '');
export function formatKeys(s) {
  const mac = isMac();
  return (mac && s.mac ? s.mac : s.keys).map((k) => (k === 'Mod' ? (mac ? 'Cmd' : 'Ctrl') : mac && k === 'Alt' ? 'Option' : k));
}
export const shortcutLabel = (id) => formatKeys(SHORTCUTS.find((s) => s.id === id)).join('+');

/** Returns the id of the global shortcut matching a keydown event, or null. */
export function matchGlobal(e) {
  if (!(e.ctrlKey || e.metaKey)) return null;
  for (const s of SHORTCUTS) {
    const g = s.global; if (!g) continue;
    if ((g.codes || [g.code]).includes(e.code) && !!g.alt === e.altKey && (g.anyShift || !!g.shift === e.shiftKey)) return s.id;
  }
  return null;
}
