import { Marked } from 'marked';
const esc = (s) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const unsafe = (href = '') => /^\s*(javascript|vbscript|data):/i.test(href);

const marked = new Marked({ gfm: true, breaks: false });
marked.use({
  extensions: [{ // ==highlight== -> <mark>
    name: 'mark', level: 'inline',
    start: (src) => src.indexOf('=='),
    tokenizer(src) {
      const m = /^==(?=\S)([\s\S]*?\S)==/.exec(src);
      if (m) return { type: 'mark', raw: m[0], text: m[1], tokens: this.lexer.inlineTokens(m[1]) };
    },
    renderer(t) { return `<mark>${this.parser.parseInline(t.tokens)}</mark>`; },
  }],
  renderer: {
    html: ({ text }) => esc(text), // raw HTML is shown as text, never executed
    link(t) { return unsafe(t.href) ? this.parser.parseInline(t.tokens) : false; },
    image(t) { return unsafe(t.href) ? esc(t.text) : false; },
  },
});
export const renderMarkdown = (src) => marked.parse(src);
