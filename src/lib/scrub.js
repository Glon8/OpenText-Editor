// Sanitizer for HTML/DOM produced by document renderers. Documents are untrusted: remove anything that can
// run code or fetch external resources, keep layout markup and inline styles (blacklist approach, because the
// renderers emit rich HTML/SVG that an allowlist would break).
const DROP = new Set(['SCRIPT', 'IFRAME', 'OBJECT', 'EMBED', 'LINK', 'META', 'BASE', 'FORM', 'FRAME', 'FRAMESET', 'APPLET', 'AUDIO', 'VIDEO', 'SOURCE', 'TRACK', 'FOREIGNOBJECT', 'ANIMATE', 'SET', 'ANIMATETRANSFORM', 'ANIMATEMOTION', 'HANDLER']);
const URL_ATTRS = new Set(['href', 'src', 'xlink:href', 'data', 'action', 'formaction', 'poster', 'background', 'srcset']);
const SAFE_LOCAL = /^(#|blob:|data:image\/(png|jpe?g|gif|webp|bmp|svg\+xml)[;,])/i;

export function cleanCss(css) {
  return css
    .replace(/@import[^;]*;?/gi, '')
    .replace(/expression\s*\(|javascript:|behavior\s*:/gi, '')
    .replace(/url\(\s*(?!['"]?(?:data:image\/|data:font\/|data:application\/font|blob:|#))[^)]*\)/gi, 'none');
}

export function scrubDom(root) {
  const walk = (node) => {
    for (const el of [...node.children]) {
      if (DROP.has(el.nodeName.toUpperCase())) { el.remove(); continue; }
      if (el.nodeName.toUpperCase() === 'STYLE') el.textContent = cleanCss(el.textContent || '');
      for (const a of [...el.attributes]) {
        const n = a.name.toLowerCase(), v = a.value.trim();
        if (n.startsWith('on')) el.removeAttribute(a.name);
        else if (URL_ATTRS.has(n)) {
          const ok = SAFE_LOCAL.test(v) || ((n === 'href' || n === 'xlink:href') && /^(https?:|mailto:)/i.test(v));
          if (!ok || n === 'srcset') el.removeAttribute(a.name);
        } else if (n === 'style') el.setAttribute('style', cleanCss(a.value));
      }
      if (el.nodeName.toUpperCase() === 'A') { el.setAttribute('rel', 'noopener noreferrer'); el.setAttribute('target', '_blank'); }
      walk(el);
    }
  };
  walk(root);
  return root;
}
