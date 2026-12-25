import { useDeferredValue, useEffect, useMemo, useState } from 'react';
import { useFindUi } from './Find.jsx';
import { parseColumns, parseRows, searchGrid } from '../../lib/gridFind.js';
import { useT } from '../../lib/settings.jsx';

const NO_MATCH = { items: [], capped: false };
export const CELL_KEY = (r, c) => r * 16384 + c; // c < 16384, so (r, c) maps to a unique number

/**
 * Search state for the spreadsheet viewers: query + optional column/row scope, the matches in the worksheet that is
 * currently shown (`rows`/`header` change with the sheet, so results never cross worksheets), and next/previous.
 * `highlight` is what DataGrid needs to paint the matches and scroll to the current one.
 */
export function useGridFind(rows, header = null) {
  const t = useT(), ui = useFindUi(), query = useDeferredValue(ui.query);
  const [colText, setColText] = useState(''), [rowText, setRowText] = useState('');
  const cols = useMemo(() => parseColumns(colText), [colText]), rws = useMemo(() => parseRows(rowText), [rowText]);
  const result = useMemo(() => (!ui.open || !query.trim() || cols.error || rws.error ? NO_MATCH
    : searchGrid({ rows, header, query, colRanges: cols.ranges, rowRanges: rws.ranges })), [ui.open, query, cols, rws, rows, header]);
  const [nav, setNav] = useState({ idx: 0, token: 0 });
  useEffect(() => setNav((n) => ({ idx: 0, token: n.token + 1 })), [result]); // new results (query, scope or sheet changed): start at the first match
  const total = result.items.length, current = result.items[nav.idx] || null;
  const step = (d) => { if (total) setNav((n) => ({ idx: (n.idx + d + total) % total, token: n.token + 1 })); };
  const highlight = useMemo(() => ({
    cells: new Set(result.items.filter((m) => m.r >= 0).map((m) => CELL_KEY(m.r, m.c))),
    headerCols: new Set(result.items.filter((m) => m.r < 0).map((m) => m.c)),
    current, token: nav.token,
  }), [result, current, nav.token]);
  const status = cols.error ? t('find.invalidCols', { ref: cols.error }) : rws.error ? t('find.invalidRows', { ref: rws.error }) : null;
  return { ui, total, current: total ? nav.idx + 1 : 0, next: () => step(1), prev: () => step(-1), highlight, status,
    scope: { colText, setColText, rowText, setRowText, colError: cols.error, rowError: rws.error } };
}

/** The two optional scope inputs shown in the search bar for spreadsheets. */
export function GridScope({ scope }) {
  const t = useT();
  const field = (value, set, error, ph, title) => (
    <input value={value} onChange={(e) => set(e.target.value)} placeholder={ph} title={title} aria-label={title} aria-invalid={error ? true : undefined} data-nav=""
      className={`h-6 w-36 rounded border bg-paper px-2 text-ink outline-none focus:border-accent ${error ? 'border-red-500' : 'border-line'}`} />
  );
  return (<>
    {field(scope.colText, scope.setColText, scope.colError, t('find.columns'), t('find.columnsTitle'))}
    {field(scope.rowText, scope.setRowText, scope.rowError, t('find.rows'), t('find.rowsTitle'))}
  </>);
}
