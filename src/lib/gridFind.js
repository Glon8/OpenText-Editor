// Cell search for the spreadsheet viewers: scope parsing and matching. Pure functions over the displayed (formatted) values;
// formulas are not evaluated or searched. Rows/columns are 0-based inside; the user-facing forms are 1-based rows and A1-style letters.
const MAX_COL = 16383; // XFD
const letters = (s) => [...s.toUpperCase()].reduce((n, ch) => n * 26 + ch.charCodeAt(0) - 64, 0) - 1; // A=0, Z=25, AA=26
const tokens = (text) => text.trim().split(/[\s,;]+/).filter(Boolean);

/** "A, C, E-G" -> { ranges: [[0,0],[2,2],[4,6]] }. Empty input -> no restriction. Invalid -> { error: <offending token> }. */
export function parseColumns(text = '') {
  if (!text.trim()) return { ranges: null, error: null };
  const ranges = [];
  for (const tok of tokens(text)) {
    const m = /^([A-Za-z]{1,3})(?:[-:]([A-Za-z]{1,3}))?$/.exec(tok);
    if (!m) return { ranges: null, error: tok };
    const a = letters(m[1]), b = m[2] ? letters(m[2]) : a;
    if (a > MAX_COL || b > MAX_COL || b < a) return { ranges: null, error: tok };
    ranges.push([a, b]);
  }
  return { ranges, error: null };
}

/** "2, 5, 10-20" -> { ranges: [[1,1],[4,4],[9,19]] } (1-based input). Empty input -> no restriction. Invalid -> { error }. */
export function parseRows(text = '') {
  if (!text.trim()) return { ranges: null, error: null };
  const ranges = [];
  for (const tok of tokens(text)) {
    const m = /^(\d{1,9})(?:-(\d{1,9}))?$/.exec(tok);
    if (!m) return { ranges: null, error: tok };
    const a = +m[1], b = m[2] ? +m[2] : a;
    if (a < 1 || b < a) return { ranges: null, error: tok };
    ranges.push([a - 1, b - 1]);
  }
  return { ranges, error: null };
}
const within = (i, ranges) => !ranges || ranges.some(([a, b]) => i >= a && i <= b);

/**
 * Case-insensitive, partial-text search of the cell values. Both scopes empty = the whole sheet; otherwise a cell must be in
 * the given columns AND rows. Header cells (CSV with a header row) are searched only when no row scope is given.
 * Returns matches in reading order: { items: [{ r, c }] (r = -1 for a header cell), capped }.
 */
export function searchGrid({ rows, header = null, query, colRanges = null, rowRanges = null, limit = 20000 }) {
  const needle = query.toLocaleLowerCase(), items = [];
  if (!query.trim()) return { items, capped: false };
  const hit = (v) => v != null && v !== '' && String(v).toLocaleLowerCase().includes(needle);
  if (header && !rowRanges) for (let c = 0; c < header.length; c++) if (within(c, colRanges) && hit(header[c])) items.push({ r: -1, c });
  for (let r = 0; r < rows.length; r++) {
    if (!within(r, rowRanges)) continue;
    const row = rows[r];
    for (let c = 0; c < row.length; c++) {
      if (within(c, colRanges) && hit(row[c])) { items.push({ r, c }); if (items.length >= limit) return { items, capped: true }; }
    }
  }
  return { items, capped: false };
}
