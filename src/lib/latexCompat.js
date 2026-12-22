// Compatibility layer for math environments that LaTeX.js does not implement (equation, align, gather, multline, ...).
// It only works on a temporary copy of the source and on the rendered DOM; the document itself is never modified.
// Flow: LaTeX.js renders the original first. If (and only if) it fails with "unknown environment: <math env>", the
// environments are swapped for placeholder paragraphs, LaTeX.js renders the rest, and each placeholder is then
// replaced by KaTeX output (or by a readable source fallback when KaTeX cannot render it).
import katex from 'katex';

const ENV_NAMES = ['equation', 'align', 'alignat', 'gather', 'multline', 'eqnarray', 'displaymath', 'math'];
const NUMBERED = new Set(['equation', 'align', 'alignat', 'gather', 'multline']); // eqnarray rows are not numbered here
const token = (i) => `LXMATHBLOCK${i}X`;
const TOKEN_RE = /LXMATHBLOCK(\d+)X/;

/** LaTeX.js reports a missing environment by name (without the star). */
export const isMathEnvError = (e) => {
  const m = /unknown environment: (\w+)/.exec(e?.message || '');
  return !!m && ENV_NAMES.includes(m[1]);
};

const inComment = (src, idx) => /(^|[^\\])%/.test(src.slice(src.lastIndexOf('\n', idx) + 1, idx));
const newlines = (s) => (s.match(/\n/g) || []).length;

/** Index of the \end{name} matching a \begin{name} (nested environments of the same name are counted). */
function findEnd(src, full, from) {
  const re = new RegExp(String.raw`\\(begin|end)\{${full.replace('*', '\\*')}\}`, 'g');
  re.lastIndex = from;
  let depth = 1, m;
  while ((m = re.exec(src))) {
    depth += m[1] === 'begin' ? 1 : -1;
    if (depth === 0) return m.index;
  }
  return -1;
}

/**
 * Replaces top-level math environments with placeholder paragraphs.
 * Returns the temporary source, the extracted blocks and a function mapping a line of the temporary source back to the original.
 */
export function extractMathBlocks(src) {
  const re = new RegExp(String.raw`\\begin\{(${ENV_NAMES.join('|')})(\*?)\}`, 'g');
  let out = '', last = 0, m;
  const blocks = [], shifts = []; // shifts: [transformedLineWhereReplacementEnds, lineDelta]
  while ((m = re.exec(src))) {
    if (inComment(src, m.index)) continue;
    const [open, env, star] = m;
    const bodyStart = m.index + open.length, end = findEnd(src, env + star, bodyStart);
    if (end < 0) continue; // unbalanced: leave it for LaTeX.js to report
    const close = `\\end{${env}${star}}`, raw = src.slice(m.index, end + close.length);
    blocks.push({ env, star: !!star, body: src.slice(bodyStart, end), raw });
    out += src.slice(last, m.index);
    const replacement = `\n\n${token(blocks.length - 1)}\n\n`;
    out += replacement;
    shifts.push([newlines(out) + 1, newlines(replacement) - newlines(raw)]);
    last = end + close.length; re.lastIndex = last;
  }
  const mapLine = (line) => shifts.reduce((l, [at, delta]) => (line >= at ? l - delta : l), line);
  return { source: out + src.slice(last), blocks, mapLine };
}

/** Splits at top-level `\\` (not inside braces or nested environments) so each row can be numbered. */
function splitRows(body) {
  const rows = [], seps = []; let brace = 0, env = 0, start = 0;
  for (let i = 0; i < body.length; i++) {
    const c = body[i];
    if (c === '\\') {
      if (body.startsWith('\\begin{', i)) env++;
      else if (body.startsWith('\\end{', i)) env--;
      else if (body[i + 1] === '\\' && brace === 0 && env === 0) {
        const opt = /^\[[^\]]*\]/.exec(body.slice(i + 2));
        const sepEnd = i + 2 + (opt ? opt[0].length : 0);
        rows.push(body.slice(start, i)); seps.push(body.slice(i, sepEnd)); start = sepEnd; i = sepEnd - 1; continue;
      }
      i++; // skip the escaped character (\{ \} \\ ...)
    } else if (c === '{') brace++;
    else if (c === '}') brace--;
  }
  rows.push(body.slice(start));
  return { rows, seps };
}
const hasTag = (s) => /\\(tag|notag|nonumber)\b/.test(s);

function numberRows(body, counter) {
  const { rows, seps } = splitRows(body);
  return rows.map((r, i) => (r.trim() && !hasTag(r) ? `${r} \\tag{${++counter.n}}` : r) + (seps[i] || '')).join('');
}

/** Builds the KaTeX input for one block (numbering continues across the document), or null for display of nothing. */
function toKatex(b, counter) {
  const numbered = !b.star && NUMBERED.has(b.env);
  const body = b.body.replace(/\\label\{[^}]*\}/g, ''); // KaTeX has no \label
  switch (b.env) {
    case 'equation': return { tex: numbered && !hasTag(body) ? `${body} \\tag{${++counter.n}}` : body, display: true };
    case 'align': case 'alignat': case 'gather':
      return { tex: `\\begin{${b.env}*}${numbered ? numberRows(body, counter) : body}\\end{${b.env}*}`, display: true };
    case 'multline': // approximation: centred lines (KaTeX has no multline); one number for the whole block
      return { tex: `\\begin{gathered}${body}\\end{gathered}${numbered && !hasTag(body) ? ` \\tag{${++counter.n}}` : ''}`, display: true };
    case 'eqnarray': return { tex: `\\begin{array}{rcl}${body}\\end{array}`, display: true };
    case 'math': return { tex: body, display: false };
    default: return { tex: body, display: true }; // displaymath
  }
}

function renderBlock(b, counter) {
  const { tex, display } = toKatex(b, counter);
  try {
    // trust:false keeps KaTeX in its safe mode (no \href, \url, \includegraphics).
    return { ok: true, display, html: katex.renderToString(tex, { displayMode: display, throwOnError: true, trust: false, strict: 'ignore', output: 'htmlAndMathml' }) };
  } catch (e) {
    return { ok: false, display, error: String(e.message || e).replace(/^KaTeX parse error: /, '') };
  }
}

/** Replaces the placeholders in the rendered page with KaTeX output / source fallbacks. Returns statistics. */
export function substituteMath(root, blocks, caption) {
  const counter = { n: 0 }, results = blocks.map((b) => renderBlock(b, counter));
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  const hits = []; for (let n = walker.nextNode(); n; n = walker.nextNode()) if (TOKEN_RE.test(n.nodeValue)) hits.push(n);
  const make = (i) => {
    const r = results[i], b = blocks[i], el = document.createElement(r.ok && !r.display ? 'span' : r.ok ? 'div' : 'figure');
    if (r.ok) { el.className = r.display ? 'math-block' : 'math-inline'; el.innerHTML = r.html; }
    else {
      el.className = 'math-fallback'; el.title = r.error;
      const cap = document.createElement('figcaption'); cap.textContent = caption;
      const pre = document.createElement('pre'); pre.textContent = b.raw; // the original source, untouched
      el.append(cap, pre);
    }
    el.dataset.env = b.env;
    return el;
  };
  for (const node of hits) {
    const m = TOKEN_RE.exec(node.nodeValue), el = make(+m[1]), p = node.parentElement;
    if (p && p.tagName === 'P' && p.textContent.trim() === m[0]) p.replaceWith(el);
    else {
      const text = node.nodeValue, i = m.index;
      node.replaceWith(document.createTextNode(text.slice(0, i)), el, document.createTextNode(text.slice(i + m[0].length)));
    }
  }
  const okCount = results.filter((r) => r.ok).length;
  return { converted: okCount, failed: results.length - okCount, envs: [...new Set(blocks.map((b) => b.env))] };
}
