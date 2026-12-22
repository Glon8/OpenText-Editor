import { useEffect, useRef, useState } from 'react';
import { parse, HtmlGenerator } from 'latex.js';
import katexCss from '@latexjs/css/katex.css?inline';
import baseCss from '@latexjs/css/base.css?inline';
import articleCss from '@latexjs/css/article.css?inline';
import bookCss from '@latexjs/css/book.css?inline';
import { scrubDom } from '../../lib/scrub.js';
import { extractMathBlocks, isMathEnvError, substituteMath } from '../../lib/latexCompat.js';
import { useT } from '../../lib/settings.jsx';
import { useDomFind, FindBar, FindButton } from './Find.jsx';
import { Notice, ToolButton, ViewerControls, Label, vo, useAsync } from './common.jsx';

// LaTeX.js parses a subset of LaTeX (sections, text, footnotes, lists, math via its bundled KaTeX, ...) into DOM.
// It throws on anything it does not support; the viewer then reports the error and shows the source instead.
const SHEETS = { katex: katexCss, base: baseCss, article: articleCss, book: bookCss };

// @font-face rules are not reliable inside shadow roots, so register the fonts once at document level.
let fontsInstalled = false;
function installFonts() {
  if (fontsInstalled) return;
  const faces = Object.values(SHEETS).join('\n').match(/@font-face\s*\{[^}]*\}/g) || [];
  const style = Object.assign(document.createElement('style'), { textContent: faces.join('\n') });
  style.dataset.latexjsFonts = '';
  document.head.append(style);
  fontsInstalled = true;
}

// LaTeX.js (all published versions) only defines the footnote counter, not \footnote itself. This minimal macro, added
// through the library's CustomMacros hook, renders a numbered marker and collects the notes for a list at the end of
// the page. \footnotemark, \footnotetext and \thanks are not covered and are reported as unsupported.
let notes = [];
class FootnoteMacros {
  static args = { footnote: ['H', 'g'] };
  constructor(generator) { this.g = generator; }
  footnote(content) {
    this.g.stepCounter('footnote');
    const n = this.g.counter('footnote');
    notes.push({ n, content });
    const mark = Object.assign(document.createElement('sup'), { id: `fnref-${n}`, className: 'footnote-mark', textContent: String(n) });
    return [mark];
  }
}
const EXTRA_CSS = `
.footnote-mark { font-size: .75em; line-height: 0; vertical-align: super; }
.footnotes { margin-top: 2em; padding-top: .6em; border-top: 1px solid currentColor; font-size: .85em; }
.footnotes ol { margin: 0; padding-left: 1.6em; }
.math-block { margin: 1em 0; overflow-x: auto; text-align: center; }
.math-fallback { margin: 1em 0; padding: .5em .8em; border: 1px dashed currentColor; font-size: .9em; }
.math-fallback figcaption { font-style: italic; opacity: .8; }
.math-fallback pre { margin: .4em 0 0; white-space: pre-wrap; font-family: ui-monospace, Consolas, monospace; }`;

function parseWith(src) {
  notes = [];
  const generator = new HtmlGenerator({ hyphenate: false, CustomMacros: FootnoteMacros }); // hyphenation patterns are not needed (and not bundled)
  parse(src, { generator });
  return generator;
}

function renderLatex(src, t) {
  // 1) LaTeX.js renders everything it supports. 2) Only if it rejects a math environment, retry on a temporary copy
  // where those environments are placeholders that are rendered with KaTeX afterwards. `src` itself is never changed.
  let generator, blocks = null;
  try { generator = parseWith(src); }
  catch (e) {
    if (!isMathEnvError(e)) throw e;
    const ex = extractMathBlocks(src);
    if (!ex.blocks.length) throw e;
    blocks = ex.blocks;
    try { generator = parseWith(ex.source); }
    catch (e2) { if (e2.location) { e2.location.start.line = ex.mapLine(e2.location.start.line); } throw e2; } // report original line numbers
  }
  const page = document.createElement('div');
  page.className = 'page';
  page.append(generator.domFragment());
  const math = blocks ? substituteMath(page, blocks, t('v.latex.mathFallback')) : null;
  if (notes.length) {
    const section = Object.assign(document.createElement('section'), { className: 'footnotes' });
    const list = document.createElement('ol');
    for (const { n, content } of notes) {
      const li = Object.assign(document.createElement('li'), { id: `fn-${n}` });
      li.append(...[].concat(content ?? []).map((c) => (typeof c === 'string' ? document.createTextNode(c) : c)));
      list.append(li);
    }
    section.append(list);
    page.append(section);
  }
  scrubDom(page); // generated DOM is treated as untrusted: no scripts, handlers, or external resources
  const sheets = [...generator.stylesAndScripts().querySelectorAll('link')].map((l) => l.getAttribute('href').split('/').pop().replace(/\.css$/, ''));
  const css = sheets.map((n) => SHEETS[n]).filter(Boolean).join('\n') + EXTRA_CSS;
  installFonts();
  return { page, css, generator, math };
}
const describe = (e) => `${e.message}${e.location ? ` (${e.location.start.line}:${e.location.start.column})` : ''}`;

export default function LatexViewer({ content, slot }) {
  const t = useT(), host = useRef(null), src = useRef(null);
  const [source, setSource] = useState(false);
  const { loading, error, data } = useAsync(() => renderLatex(content, t), [content, t]);
  const showSource = source || !!error;
  const find = useDomFind(() => (showSource ? src.current : host.current?.shadowRoot), [showSource, data]);

  useEffect(() => {
    if (!data || showSource || !host.current) return;
    const root = host.current.shadowRoot || host.current.attachShadow({ mode: 'open' }); // isolates LaTeX.js styles from the app
    const style = Object.assign(document.createElement('style'), { textContent: data.css });
    root.replaceChildren(style, data.page);
    data.generator.applyLengthsAndGeometryToDom(host.current); // page geometry as CSS variables, as the library's own component does
  }, [data, showSource]);

  if (loading) return <Notice text={t('v.latex.rendering')} />;
  return (
    <div className="relative h-full bg-paper">
      <FindBar find={find} />
      <div className="h-full overflow-auto">
      <ViewerControls slot={slot}>
        <ToolButton icon="pi-eye" title={t('v.latex.rendered')} className={vo(1)} active={!showSource} disabled={!!error} onClick={() => setSource(false)} />
        <ToolButton icon="pi-code" title={t('v.latex.source')} className={vo(2)} active={showSource} onClick={() => setSource(true)} />
        <Label className={vo(3, true)}>LaTeX.js</Label>
        <FindButton find={find} className={vo(10, true)} />
      </ViewerControls>
      <div className="mx-auto max-w-[56rem] px-8 py-6">
        <p className={`mb-4 rounded px-3 py-1.5 text-xs ${error ? 'bg-red-50 text-red-800' : 'bg-chrome text-mute'}`} role={error ? 'alert' : undefined}>
          {error ? t('v.latex.error', { msg: describe(error) }) : t('v.latex.note')}
        </p>
        {data?.math && !showSource && (
          <p className="mb-4 rounded bg-chrome px-3 py-1.5 text-xs text-mute">
            {t('v.latex.mathNote', { n: data.math.converted + data.math.failed, envs: data.math.envs.join(', ') })}
            {data.math.failed > 0 && ` ${t('v.latex.mathBad', { bad: data.math.failed })}`}
          </p>
        )}
        {showSource ? <pre ref={src} className="whitespace-pre-wrap font-mono text-[13px] leading-relaxed">{content}</pre> : <div ref={host} />}
      </div>
      </div>
    </div>
  );
}
