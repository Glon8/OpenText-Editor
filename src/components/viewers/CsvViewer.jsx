import { useMemo, useState } from 'react';
import Papa from 'papaparse';
import DataGrid from './DataGrid.jsx';
import { Notice, ToolButton, ViewerControls, Label, errText, useAsync, vo } from './common.jsx';

export default function CsvViewer({ content, slot }) {
  const [hasHeader, setHasHeader] = useState(true);
  // Papa handles quoted fields, escaped quotes, embedded newlines, and auto-detects the delimiter.
  const { loading, error, data } = useAsync(() => Papa.parse(content, { skipEmptyLines: true }), [content]);
  const table = useMemo(() => {
    if (!data) return null;
    const rows = data.data.map((r) => r.map((c) => (c == null ? '' : String(c))));
    return hasHeader && rows.length ? { header: rows[0], rows: rows.slice(1) } : { header: null, rows };
  }, [data, hasHeader]);
  if (loading) return <Notice text="Parsing CSV…" />;
  if (error) return <Notice error text={`Could not parse this CSV: ${errText(error)}`} />;
  const delim = data.meta.delimiter === '\t' ? 'tab' : data.meta.delimiter;
  return (
    <div className="flex h-full flex-col">
      <ViewerControls slot={slot}>
        <ToolButton icon="pi-table" active={hasHeader} title="Treat the first row as column headers" className={vo(1,true)} onClick={() => setHasHeader((h) => !h)} />
        <Label className={vo(2,true)}>{table.rows.length.toLocaleString()} rows · delimiter “{delim}”</Label>
      </ViewerControls>
      {data.errors.length > 0 && <p className="shrink-0 border-b border-line bg-amber-50 px-3 py-1 text-xs text-amber-900">{data.errors.length} parsing warning(s); first: {data.errors[0].message} (row {data.errors[0].row + 1})</p>}
      <div className="min-h-0 flex-1"><DataGrid rows={table.rows} header={table.header} /></div>
    </div>
  );
}
