// "Live preview": renders Markdown formatting in place inside the CodeMirror document.
// The Markdown text stays the single source of truth, so edits need no HTML->Markdown conversion.
// Syntax marks are hidden except where the cursor/selection touches them.
import { Decoration, ViewPlugin, WidgetType } from '@codemirror/view';
import { syntaxTree } from '@codemirror/language';

class Bullet extends WidgetType { eq() { return true; } toDOM() { const s = document.createElement('span'); s.className = 'lp-bullet'; s.textContent = '•'; return s; } }
class Rule extends WidgetType { eq() { return true; } toDOM() { const s = document.createElement('span'); s.className = 'lp-rule'; return s; } }

const hide = Decoration.replace({}), bullet = Decoration.replace({ widget: new Bullet() }), rule = Decoration.replace({ widget: new Rule() });
const mark = (c) => Decoration.mark({ class: c }), lineDeco = (c) => Decoration.line({ class: c });
const INLINE = { Emphasis: 'lp-em', StrongEmphasis: 'lp-strong', Strikethrough: 'lp-del', InlineCode: 'lp-code', Link: 'lp-link' };

function build(view) {
  const { state } = view, { doc } = state, sel = state.selection.ranges, out = [], codeLines = new Set();

  const touch = (a, b) => sel.some((r) => r.from <= b && r.to >= a);
  const lineTouched = (pos) => { const l = doc.lineAt(pos); return touch(l.from, l.to); };
  const eachLine = (a, b, fn) => { for (let n = doc.lineAt(a).number; n <= doc.lineAt(b).number; n++) fn(doc.line(n)); };

  for (const { from, to } of view.visibleRanges) {
    syntaxTree(state).iterate({
      from, to, enter(n) {
        const name = n.name; let m;
        if ((m = /^ATXHeading(\d)$/.exec(name))) out.push(lineDeco('lp-h' + m[1]).range(doc.lineAt(n.from).from));
        else if ((m = /^SetextHeading(\d)$/.exec(name))) eachLine(n.from, n.to, (l) => out.push(lineDeco('lp-h' + m[1]).range(l.from)));
        else if (name === 'HeaderMark' && n.node.parent?.name.startsWith('ATX')) {
          const l = doc.lineAt(n.from); if (!touch(l.from, l.to)) out.push(hide.range(n.from, Math.min(n.to + 1, l.to)));
        } else if (INLINE[name]) out.push(mark(INLINE[name]).range(n.from, n.to));
        else if (name === 'EmphasisMark' || name === 'StrikethroughMark') {
          const p = n.node.parent; if (!touch(p.from, p.to)) out.push(hide.range(n.from, n.to));
        } else if (name === 'CodeMark' || name === 'LinkMark' || name === 'URL' || name === 'LinkTitle') {
          const p = n.node.parent, ok = name === 'CodeMark' ? p.name === 'InlineCode' : p.name === 'Link';
          if (ok && !touch(p.from, p.to)) out.push(hide.range(n.from, n.to));
        } else if (name === 'Blockquote') eachLine(n.from, n.to, (l) => out.push(lineDeco('lp-quote').range(l.from)));
        else if (name === 'QuoteMark') { const l = doc.lineAt(n.from); if (!touch(l.from, l.to)) out.push(hide.range(n.from, Math.min(n.to + 1, l.to))); }
        else if (name === 'ListMark') { if (/^[-*+]$/.test(doc.sliceString(n.from, n.to)) && !lineTouched(n.from)) out.push(bullet.range(n.from, n.to)); }
        else if (name === 'HorizontalRule') { if (!lineTouched(n.from)) out.push(rule.range(n.from, n.to)); }
        else if (name === 'FencedCode' || name === 'CodeBlock') eachLine(n.from, n.to, (l) => { codeLines.add(l.number); out.push(lineDeco('lp-codeblock').range(l.from)); });
      }
    });
    for (let pos = from; pos <= to;) { // ==highlight== (not part of the Markdown grammar)
      const l = doc.lineAt(pos);
      if (!codeLines.has(l.number) && l.text.includes('==')) {
        for (const m of l.text.matchAll(/==(?=\S)([^=]*?\S)==/g)) {
          const a = l.from + m.index, b = a + m[0].length;
          out.push(mark('lp-mark').range(a, b));
          if (!touch(a, b)) { out.push(hide.range(a, a + 2)); out.push(hide.range(b - 2, b)); }
        }
      }
      pos = l.to + 1;
    }
  }
  return Decoration.set(out, true);
}

export const livePreview = ViewPlugin.fromClass(class {
  constructor(view) { this.decorations = build(view); }
  update(u) { if (u.docChanged || u.selectionSet || u.viewportChanged || syntaxTree(u.startState) !== syntaxTree(u.state)) this.decorations = build(u.view); }
}, { decorations: (v) => v.decorations });
