// Text search over rendered document DOM, without modifying that DOM.
// Matches are Range objects painted with the CSS Custom Highlight API (::highlight); where an engine lacks it,
// only the current match is shown, as a normal text selection.
const BLOCK = new Set(['P', 'DIV', 'LI', 'UL', 'OL', 'DL', 'DT', 'DD', 'H1', 'H2', 'H3', 'H4', 'H5', 'H6', 'TABLE', 'THEAD', 'TBODY', 'TR', 'TD', 'TH',
  'PRE', 'SECTION', 'ARTICLE', 'ASIDE', 'HEADER', 'FOOTER', 'NAV', 'BLOCKQUOTE', 'FIGURE', 'FIGCAPTION', 'BR', 'HR']);
const SKIP = new Set(['STYLE', 'SCRIPT', 'TEMPLATE', 'NOSCRIPT']);

/** Text nodes grouped by block, so a match can span inline elements (bold, links) but never two paragraphs. */
export function collectGroups(root) {
  const groups = []; let cur = { text: '', nodes: [] };
  const flush = () => { if (cur.text) groups.push(cur); cur = { text: '', nodes: [] }; };
  const walk = (n) => {
    for (let c = n.firstChild; c; c = c.nextSibling) {
      if (c.nodeType === 3) { cur.nodes.push({ node: c, start: cur.text.length }); cur.text += c.nodeValue; }
      else if (c.nodeType === 1) {
        if (SKIP.has(c.tagName) || c.hidden || c.classList?.contains('katex-mathml')) continue; // MathML copy would double every match
        const block = BLOCK.has(c.tagName);
        if (block) flush();
        walk(c);
        if (block) flush();
      }
    }
  };
  walk(root); flush();
  return groups;
}

const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
/** Case-insensitive; any whitespace in the query matches any run of whitespace (including non-breaking spaces). */
export function matcher(query) {
  const parts = query.trim().split(/\s+/).filter(Boolean).map(esc);
  return parts.length ? new RegExp(parts.join('[\\s\\u00a0]+'), 'giu') : null;
}
/** Number of matches in each text (used for PDF pages that are not rendered). */
export function countIn(texts, query) {
  const re = matcher(query); if (!re) return 0;
  let n = 0; for (const t of texts) for (const m of t.matchAll(re)) if (m[0]) n++;
  return n;
}

function toRange(g, s, e) {
  const r = document.createRange(); let started = false;
  for (const { node, start } of g.nodes) {
    const end = start + node.nodeValue.length;
    if (!started && s < end) { r.setStart(node, s - start); started = true; }
    if (started && e <= end) { r.setEnd(node, e - start); break; }
  }
  return r;
}
export function findRanges(root, query, limit = 5000) {
  const re = matcher(query), out = []; if (!re) return out;
  for (const g of collectGroups(root)) {
    for (const m of g.text.matchAll(re)) {
      if (!m[0]) continue;
      out.push(toRange(g, m.index, m.index + m[0].length));
      if (out.length >= limit) return out;
    }
  }
  return out;
}

const supports = () => typeof CSS !== 'undefined' && !!CSS.highlights && typeof Highlight !== 'undefined';

const STYLE = '::highlight(docfind-all){background-color:#fde68a;color:#1b2230}::highlight(docfind-current){background-color:#f97316;color:#111}';
// highlight pseudo-elements are styled from the tree scope that owns the text
function ensureStyle(scope) {
  const host = typeof ShadowRoot !== 'undefined' && scope instanceof ShadowRoot ? scope : document.head;
  if (host.querySelector('style[data-docfind]')) return;
  const s = document.createElement('style'); s.dataset.docfind = ''; s.textContent = STYLE; host.append(s);
}

export function paint(all, current, scope) {
  ensureStyle(scope || document);
  if (supports()) {
    CSS.highlights.set('docfind-all', new Highlight(...all));
    if (current) { const h = new Highlight(current); h.priority = 1; CSS.highlights.set('docfind-current', h); } else CSS.highlights.delete('docfind-current');
  } else if (current) { const sel = window.getSelection(); sel.removeAllRanges(); sel.addRange(current); }
}

export function clearPaint() { if (supports()) { CSS.highlights.delete('docfind-all'); CSS.highlights.delete('docfind-current'); } }

export function scrollToRange(r) {
  const el = r.startContainer.nodeType === 1 ? r.startContainer : r.startContainer.parentElement;
  el?.scrollIntoView?.({ block: 'center', inline: 'nearest' });
}
