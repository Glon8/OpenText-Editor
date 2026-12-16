// Minimal ODT -> DOM converter (odt.js is not published on npm, so this covers the common subset:
// headings, paragraphs, bold/italic/underline/colour spans, links, lists, tables, embedded images).
// Anything it does not understand is skipped and counted instead of failing.
import JSZip from 'jszip';

const MIME = { png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg', gif: 'image/gif', webp: 'image/webp', bmp: 'image/bmp' };
const COLOR = /^#[0-9a-f]{3,8}$/i, LEN = /^[\d.]+(pt|px|cm|mm|in)$/;
const attr = (el, a) => el?.getAttribute(a) || '';

function readStyles(xml) {
  const map = new Map();
  for (const st of xml.getElementsByTagName('style:style')) {
    const css = [], tp = st.getElementsByTagName('style:text-properties')[0], pp = st.getElementsByTagName('style:paragraph-properties')[0];
    if (tp) {
      if (attr(tp, 'fo:font-weight') === 'bold') css.push('font-weight:700');
      if (attr(tp, 'fo:font-style') === 'italic') css.push('font-style:italic');
      const deco = [];
      if (attr(tp, 'style:text-underline-style') && attr(tp, 'style:text-underline-style') !== 'none') deco.push('underline');
      if (attr(tp, 'style:text-line-through-style') && attr(tp, 'style:text-line-through-style') !== 'none') deco.push('line-through');
      if (deco.length) css.push(`text-decoration:${deco.join(' ')}`);
      if (COLOR.test(attr(tp, 'fo:color'))) css.push(`color:${attr(tp, 'fo:color')}`);
      if (COLOR.test(attr(tp, 'fo:background-color'))) css.push(`background-color:${attr(tp, 'fo:background-color')}`);
      if (LEN.test(attr(tp, 'fo:font-size'))) css.push(`font-size:${attr(tp, 'fo:font-size')}`);
    }
    const al = attr(pp, 'fo:text-align');
    if (al) css.push(`text-align:${{ start: 'left', end: 'right', center: 'center', justify: 'justify' }[al] || 'left'}`);
    if (css.length) map.set(attr(st, 'style:name'), css.join(';'));
  }
  return map;
}

function convert(node, parent, ctx) {
  const add = (tag, n, recurse = true) => {
    const el = document.createElement(tag), css = ctx.styles.get(attr(n, 'text:style-name')) || ctx.styles.get(attr(n, 'table:style-name'));
    if (css) el.setAttribute('style', css);
    parent.append(el); if (recurse) convert(n, el, ctx); return el;
  };
  for (const n of node.childNodes) {
    if (n.nodeType === 3) { parent.append(n.nodeValue); continue; }
    if (n.nodeType !== 1) continue;
    switch (n.nodeName) {
      case 'text:p': add('p', n); break;
      case 'text:h': add(`h${Math.min(6, Math.max(1, +attr(n, 'text:outline-level') || 1))}`, n); break;
      case 'text:span': add('span', n); break;
      case 'text:a': { const a = add('a', n); const h = attr(n, 'xlink:href'); if (h) a.setAttribute('href', h); break; }
      case 'text:line-break': parent.append(document.createElement('br')); break;
      case 'text:tab': parent.append('    '); break;
      case 'text:s': parent.append(' '.repeat(+attr(n, 'text:c') || 1)); break;
      case 'text:list': add('ul', n); break;
      case 'text:list-item': case 'text:list-header': add('li', n); break;
      case 'table:table': { const t = add('table', n, false); const b = document.createElement('tbody'); t.append(b); convert(n, b, ctx); break; }
      case 'table:table-header-rows': case 'table:table-rows': convert(n, parent, ctx); break;
      case 'table:table-row': add('tr', n); break;
      case 'table:table-cell': { const td = add('td', n); const cs = +attr(n, 'table:number-columns-spanned'), rs = +attr(n, 'table:number-rows-spanned'); if (cs > 1) td.colSpan = cs; if (rs > 1) td.rowSpan = rs; break; }
      case 'draw:image': {
        const src = ctx.images.get(attr(n, 'xlink:href'));
        if (src) { const img = document.createElement('img'); img.src = src; parent.append(img); } else ctx.skipped++;
        break;
      }
      case 'draw:frame': convert(n, parent, ctx); break;
      case 'table:table-column': case 'table:covered-table-cell': case 'text:note': case 'office:annotation': case 'text:tracked-changes':
      case 'text:sequence-decls': case 'text:soft-page-break': case 'text:bookmark': case 'text:bookmark-start': case 'text:bookmark-end': break;
      default:
        if (/^(draw|chart|math|dr3d):/.test(n.nodeName)) ctx.skipped++; else convert(n, parent, ctx);
    }
  }
}

export async function odtToDom(bytes) {
  let zip;
  try { zip = await JSZip.loadAsync(bytes); } catch { throw new Error('Not a valid ODT file (it is not a ZIP-based OpenDocument package).'); }
  const file = zip.file('content.xml');
  if (!file) throw new Error('Not a valid ODT file (content.xml is missing).');
  const xml = new DOMParser().parseFromString(await file.async('string'), 'application/xml');
  if (xml.getElementsByTagName('parsererror').length) throw new Error('The document content could not be parsed.');
  const body = xml.getElementsByTagName('office:text')[0];
  if (!body) throw new Error('This file does not contain a text document.');
  const images = new Map();
  for (const im of xml.getElementsByTagName('draw:image')) {
    const href = attr(im, 'xlink:href'), ext = href.split('.').pop().toLowerCase(), f = zip.file(href);
    if (f && MIME[ext] && !images.has(href)) images.set(href, `data:${MIME[ext]};base64,${await f.async('base64')}`);
  }
  const ctx = { styles: readStyles(xml), images, skipped: 0 }, root = document.createElement('article');
  convert(body, root, ctx);
  return { root, skipped: ctx.skipped };
}
