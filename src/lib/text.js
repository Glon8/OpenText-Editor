const segmenter = typeof Intl !== 'undefined' && Intl.Segmenter ? new Intl.Segmenter(undefined, { granularity: 'grapheme' }) : null;
/** User-perceived character count (grapheme clusters). Falls back to code points without Intl.Segmenter. */
export function graphemeCount(s) {
  if (!s) return 0;
  if (/^[\x20-\x7e\n\t]*$/.test(s)) return s.length; // plain ASCII fast path
  if (segmenter) { let n = 0; for (const _ of segmenter.segment(s)) n++; return n; }
  return Array.from(s).length;
}
