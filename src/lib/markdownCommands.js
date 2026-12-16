import { EditorSelection } from '@codemirror/state';
import { syntaxTree } from '@codemirror/language';
import { SHORTCUTS } from '../config/shortcuts.js';

const LINKY = new Set(['Link', 'Image', 'Autolink', 'URL']);
/** True when any selection range sits on (or inside) an existing link node of the parsed document. */
export function isLinked(state) {
  const tree = syntaxTree(state);
  return state.selection.ranges.some((r) => {
    let hit = false;
    if (r.empty) {
      for (let n = tree.resolveInner(r.from, 0); n && !hit; n = n.parent) if (LINKY.has(n.name) && n.from < r.from && r.from < n.to) hit = true;
    } else {
      tree.iterate({ from: r.from, to: r.to, enter: (n) => { if (LINKY.has(n.name) && n.from < r.to && n.to > r.from) hit = true; return !hit; } });
    }
    return hit;
  });
}

const finish = (view) => view.focus();

function wrap(view, before, after = before) {
  const bl = before.length, al = after.length;
  view.dispatch(view.state.changeByRange((r) => {
    const doc = view.state.doc, { from, to } = r;
    const b = doc.sliceString(Math.max(0, from - bl), from), a = doc.sliceString(to, Math.min(doc.length, to + al));
    const sel = doc.sliceString(from, to);
    const single = bl === 1 && after === before;
    const extraB = single && from - bl - 1 >= 0 ? doc.sliceString(from - bl - 1, from - bl) : '';
    const extraA = single ? doc.sliceString(to + al, to + al + 1) : '';
    if (b === before && a === after && extraB !== before && extraA !== before)
      return { changes: [{ from: from - bl, to: from }, { from: to, to: to + al }], range: EditorSelection.range(from - bl, to - bl) };
    if (sel.length >= bl + al && sel.startsWith(before) && sel.endsWith(after))
      return { changes: [{ from, to: from + bl }, { from: to - al, to }], range: EditorSelection.range(from, to - bl - al) };
    return { changes: [{ from, insert: before }, { from: to, insert: after }],
      range: from === to ? EditorSelection.cursor(from + bl) : EditorSelection.range(from + bl, to + bl) };
  }), { userEvent: 'input.format', scrollIntoView: true });
  finish(view);
}

function selectedLines(view) {
  const { doc, selection } = view.state, seen = new Set(), out = [];
  for (const r of selection.ranges) {
    const first = doc.lineAt(r.from).number;
    let last = doc.lineAt(r.to).number;
    if (r.to > r.from && last > first && doc.lineAt(r.to).from === r.to) last--;
    for (let n = first; n <= last; n++) if (!seen.has(n)) { seen.add(n); out.push(doc.line(n)); }
  }
  return out;
}

function linePrefix(view, { match, strip, prefix }) {
  const lines = selectedLines(view);
  const targets = lines.filter((l) => l.text.trim() || lines.length === 1);
  if (!targets.length) return finish(view);
  const rest = (l) => { const ind = l.text.match(/^\s*/)[0].length; return [ind, l.text.slice(ind)]; };
  const allOn = targets.every((l) => match.test(rest(l)[1]));
  let n = 0;
  const changes = targets.map((l) => {
    const [ind, text] = rest(l), s = strip.exec(text), from = l.from + ind;
    return { from, to: from + (s ? s[0].length : 0), insert: allOn ? '' : prefix(++n) };
  });
  const spec = { changes, userEvent: 'input.format', scrollIntoView: true };
  const main = view.state.selection.main;
  if (main.empty) { // keep a lone cursor after the inserted marker
    const c = changes.find((ch) => main.head >= ch.from && main.head <= view.state.doc.lineAt(ch.from).to);
    if (c) spec.selection = EditorSelection.cursor(main.head >= c.to ? main.head + c.insert.length - (c.to - c.from) : c.from + c.insert.length);
  }
  view.dispatch(spec); finish(view);
}

function heading(view, level) {
  const changes = selectedLines(view).map((l) => {
    const m = /^(#{1,6})\s+/.exec(l.text), strip = m ? m[0].length : 0;
    const off = level === 0 || (m && m[1].length === level);
    return { from: l.from, to: l.from + strip, insert: off ? '' : '#'.repeat(level) + ' ' };
  });
  view.dispatch({ changes, userEvent: 'input.format' }); finish(view);
}

function template(view, build) {
  view.dispatch(view.state.changeByRange((r) => {
    const sel = view.state.doc.sliceString(r.from, r.to);
    const { text, select } = build(sel);
    return { changes: { from: r.from, to: r.to, insert: text }, range: EditorSelection.range(r.from + select[0], r.from + select[1]) };
  }), { userEvent: 'input.format', scrollIntoView: true });
  finish(view);
}

function codeBlock(view) {
  view.dispatch(view.state.changeByRange((r) => {
    const doc = view.state.doc, sel = doc.sliceString(r.from, r.to);
    const lead = r.from > doc.lineAt(r.from).from ? '\n' : '';
    const text = `${lead}\`\`\`\n${sel}\n\`\`\``;
    const start = r.from + lead.length + 4;
    return { changes: { from: r.from, to: r.to, insert: text }, range: EditorSelection.range(start, start + sel.length) };
  }), { userEvent: 'input.format', scrollIntoView: true });
  finish(view);
}

function rule(view) {
  const line = view.state.doc.lineAt(view.state.selection.main.head);
  const insert = line.text.trim() ? '\n\n---\n' : '---\n';
  view.dispatch({ changes: { from: line.to, insert }, selection: EditorSelection.cursor(line.to + insert.length), userEvent: 'input.format', scrollIntoView: true });
  finish(view);
}

export const mdCommands = {
  bold: (v) => wrap(v, '**'), italic: (v) => wrap(v, '*'), strike: (v) => wrap(v, '~~'),
  highlight: (v) => wrap(v, '=='), inlineCode: (v) => wrap(v, '`'),
  heading, codeBlock, rule,
  bullet: (v) => linePrefix(v, { match: /^[-*+]\s+/, strip: /^([-*+]|\d+[.)])\s+/, prefix: () => '- ' }),
  number: (v) => linePrefix(v, { match: /^\d+[.)]\s+/, strip: /^([-*+]|\d+[.)])\s+/, prefix: (n) => `${n}. ` }),
  quote: (v) => linePrefix(v, { match: /^>\s?/, strip: /^>\s?/, prefix: () => '> ' }),
  link: (v) => isLinked(v.state) ? finish(v) : template(v, (s) => { const t = s || 'link text'; return { text: `[${t}](url)`, select: [t.length + 3, t.length + 6] }; }),
  image: (v) => template(v, (s) => { const t = s || 'alt text'; return { text: `![${t}](url)`, select: [t.length + 4, t.length + 7] }; }),
};

// Editor key bindings come from the shared shortcut definitions (config/shortcuts.js), which also feed the Help overlay.
const keyRun = (fn) => (v) => { fn(v); return true; };
export const MD_KEYS = SHORTCUTS.filter((s) => s.md).map((s) => ({ key: s.cm, run: keyRun(mdCommands[s.md]) }));
