// Shared editing actions for the Markdown/Plain and Code editors. Each takes the active CodeMirror view and
// works on its real selection, so undo, cursor and read-only behaviour stay those of the editor itself.
import { EditorSelection } from '@codemirror/state';
import { selectAll } from '@codemirror/commands';
import { openSearchPanel } from '@codemirror/search';
import { SHORTCUTS } from '../config/shortcuts.js';

const selectedText = (s) => s.selection.ranges.filter((r) => !r.empty).map((r) => s.sliceDoc(r.from, r.to)).join(s.lineBreak);
const pad = (n) => String(n).padStart(2, '0');
/** Local date and time as YYYY-MM-DD HH:mm. */
export const formatDateTime = (d = new Date()) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;

async function writeClipboard(text) {
  if (navigator.clipboard?.writeText) return navigator.clipboard.writeText(text);
  const ta = Object.assign(document.createElement('textarea'), { value: text });
  document.body.append(ta); ta.select();
  const ok = document.execCommand('copy'); ta.remove();
  if (!ok) throw new Error('clipboard unavailable');
}
export class PasteBlockedError extends Error {}

export const editTools = {
  async copy(v) { const t = selectedText(v.state); if (t) await writeClipboard(t); v.focus(); },
  async cut(v) {
    if (v.state.readOnly) return;
    const t = selectedText(v.state); if (!t) return;
    await writeClipboard(t); // only delete once the text is safely on the clipboard
    v.dispatch(v.state.changeByRange((r) => ({ changes: r.empty ? [] : { from: r.from, to: r.to }, range: EditorSelection.cursor(r.from) })), { userEvent: 'delete.cut', scrollIntoView: true });
    v.focus();
  },
  async paste(v) {
    if (v.state.readOnly) return;
    let text;
    try { text = await navigator.clipboard.readText(); } catch { throw new PasteBlockedError(); }
    v.dispatch(v.state.replaceSelection(text), { userEvent: 'input.paste', scrollIntoView: true });
    v.focus();
  },
  selectAll(v) { selectAll(v); v.focus(); },
  dateTime(v) {
    if (v.state.readOnly) return;
    v.dispatch(v.state.replaceSelection(formatDateTime()), { userEvent: 'input', scrollIntoView: true });
    v.focus();
  },
  find(v) { openSearchPanel(v); v.focus(); }, // the same CodeMirror search used by Code mode
};

export const EDIT_KEYS = SHORTCUTS.filter((s) => s.edit).map((s) => ({ key: s.cm, run: (v) => { editTools[s.edit](v); return true; } }));
