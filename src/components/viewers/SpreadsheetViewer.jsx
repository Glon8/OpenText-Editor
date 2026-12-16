import { useMemo, useState } from 'react';
import * as XLSX from 'xlsx';
import DataGrid from './DataGrid.jsx';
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
  const [idx, setIdx] = useState(0);
  const sheet = useMemo(() => {
    if (!wb) return null;
    try {
      const ws = wb.book.Sheets[wb.names[idx]];
      const rows = XLSX.utils.sheet_to_json(ws, { header: 1, raw: false, defval: '' }); // formatted text, as displayed in Excel
      const widths = (ws['!cols'] || []).map((c) => (c && (c.wpx || (c.wch && c.wch * 7))) || 0);
      return { rows, widths };
    } catch (e) { return { error: errText(e) }; }
  }, [wb, idx]);

  if (loading) return <Notice text={t('v.xls.reading')} />;
  if (error) return <Notice error text={t('v.xls.error', { msg: errMsg(error, t) })} />;
  const n = wb.names.length;
  return (
    <div className="flex h-full flex-col">
      <ViewerControls slot={slot}>
        <ToolButton icon="pi-chevron-left" title={t('v.xls.prev')} className={vo(2)} disabled={idx === 0} onClick={() => setIdx(idx - 1)} />
        <Label className={vo(1, true)}>{t('v.xls.sheet', { n: idx + 1, total: n })}</Label>
        <ToolButton icon="pi-chevron-right" title={t('v.xls.next')} className={vo(3)} disabled={idx >= n - 1} onClick={() => setIdx(idx + 1)} />
      </ViewerControls>
      <div className="min-h-0 flex-1">
        {sheet?.error ? <Notice error text={t('v.xls.sheetError', { msg: sheet.error })} /> : <DataGrid key={idx} rows={sheet.rows} widths={sheet.widths} />}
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
