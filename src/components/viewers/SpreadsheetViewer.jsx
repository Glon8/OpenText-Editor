import { useMemo, useState } from 'react';
import * as XLSX from 'xlsx';
import DataGrid from './DataGrid.jsx';
import { FindBar, FindButton } from './Find.jsx';
import { useGridFind, GridScope } from './useGridFind.jsx';

const NO_ROWS = [];
import { useT } from '../../lib/settings.jsx';
import { Notice, ToolButton, ViewerControls, Label, errText, useAsync, vo, errMsg } from './common.jsx';

// XLS, XLSX and ODS. Data only is read: SheetJS never executes macros (bookVBA is off) or scripts.
export default function SpreadsheetViewer({ bytes, slot }) {
  const t = useT();
  const { loading, error, data: wb } = useAsync(() => {
    const book = XLSX.read(new Uint8Array(bytes), { type: 'array', cellDates: true, cellStyles: true, bookVBA: false });
    const hidden = (i) => (book.Workbook?.Sheets?.[i]?.Hidden || 0) > 0;
    const names = book.SheetNames.filter((_, i) => !hidden(i));
    if (!names.length) throw Object.assign(new Error('no visible sheets'), { key: 'err.noSheets' });
    return { book, names };
  }, [bytes]);
  const [idx, setIdx] = useState(0), [wrap, setWrap] = useState(false);
  const sheet = useMemo(() => {
    if (!wb) return null;
    try {
      const ws = wb.book.Sheets[wb.names[idx]];
      const rows = XLSX.utils.sheet_to_json(ws, { header: 1, raw: false, defval: '' }); // formatted text, as displayed in Excel
      // Original column widths / row heights (px), re-based to the first row/column that sheet_to_json starts from.
      const range = ws['!ref'] ? XLSX.utils.decode_range(ws['!ref']) : { s: { r: 0, c: 0 } };
      const widths = [], heights = [];
      (ws['!cols'] || []).forEach((c, abs) => { const w = c && (c.wpx || (c.wch && c.wch * 7 + 5)); if (w && abs >= range.s.c) widths[abs - range.s.c] = Math.round(w); });
      (ws['!rows'] || []).forEach((r, abs) => { const h = r && (r.hpx || (r.hpt && (r.hpt * 4) / 3)); if (h && abs >= range.s.r) heights[abs - range.s.r] = Math.round(h); });
      return { rows, widths, heights };
    } catch (e) { return { error: errText(e) }; }
  }, [wb, idx]);

  const gf = useGridFind(sheet?.rows || NO_ROWS); // searches only the worksheet that is open
  if (loading) return <Notice text={t('v.xls.reading')} />;
  if (error) return <Notice error text={t('v.xls.error', { msg: errMsg(error, t) })} />;
  const n = wb.names.length;
  return (
    <div className="relative flex h-full flex-col">
      <FindBar find={gf} extras={<GridScope scope={gf.scope} />} status={gf.status} />
      <ViewerControls slot={slot}>
        <ToolButton icon="pi-chevron-left" title={t('v.xls.prev')} className={vo(2)} disabled={idx === 0} onClick={() => setIdx(idx - 1)} />
        <Label className={vo(1, true)}>{t('v.xls.sheet', { n: idx + 1, total: n })}</Label>
        <ToolButton icon="pi-chevron-right" title={t('v.xls.next')} className={vo(3)} disabled={idx >= n - 1} onClick={() => setIdx(idx + 1)} />
        <ToolButton icon="pi-arrow-right-arrow-left" title={t('v.grid.wrap')} className={vo(4, true)} active={wrap} onClick={() => setWrap((w) => !w)} />
        <FindButton find={gf} className={vo(5, true)} />
      </ViewerControls>
      <div className="min-h-0 flex-1">
        {sheet?.error ? <Notice error text={t('v.xls.sheetError', { msg: sheet.error })} /> : <DataGrid key={idx} rows={sheet.rows} widths={sheet.widths} heights={sheet.heights} wrap={wrap} find={gf.highlight} />}
      </div>
      <div role="tablist" aria-label={t('v.xls.sheets')} className="flex shrink-0 gap-px overflow-x-auto border-t border-line bg-chrome px-1 pt-1">
        {wb.names.map((name, i) => (
          <button key={name} role="tab" aria-selected={i === idx} onClick={() => setIdx(i)}
            className={`max-w-48 truncate rounded-t px-3 py-1 text-xs transition-colors ${i === idx ? 'bg-paper font-medium text-accent' : 'text-mute hover:bg-ink/[.06]'}`}>{name}</button>
        ))}
      </div>
    </div>
  );
}
