import { useMemo, useState } from 'react';
import Papa from 'papaparse';
import DataGrid from './DataGrid.jsx';
import { FindBar, FindButton } from './Find.jsx';
import { useGridFind, GridScope } from './useGridFind.jsx';

const NO_ROWS = [];
import { useT } from '../../lib/settings.jsx';
import { Notice, ToolButton, ViewerControls, Label, errText, useAsync, vo, errMsg } from './common.jsx';

export default function CsvViewer({ content, slot }) {
  const t = useT();
  const [hasHeader, setHasHeader] = useState(true), [wrap, setWrap] = useState(false);
  // Papa handles quoted fields, escaped quotes, embedded newlines, and auto-detects the delimiter.
  const { loading, error, data } = useAsync(() => Papa.parse(content, { skipEmptyLines: true }), [content]);
  const table = useMemo(() => {
    if (!data) return null;
    const rows = data.data.map((r) => r.map((c) => (c == null ? '' : String(c))));
    return hasHeader && rows.length ? { header: rows[0], rows: rows.slice(1) } : { header: null, rows };
  }, [data, hasHeader]);
  const gf = useGridFind(table?.rows || NO_ROWS, table?.header || null);
  if (loading) return <Notice text={t('v.csv.parsing')} />;
  if (error) return <Notice error text={t('v.csv.error', { msg: errMsg(error, t) })} />;
  const delim = data.meta.delimiter === '\t' ? t('v.csv.tab') : data.meta.delimiter;
  return (
    <div className="relative flex h-full flex-col">
      <FindBar find={gf} extras={<GridScope scope={gf.scope} />} status={gf.status} />
      <ViewerControls slot={slot}>
        <ToolButton icon="pi-table" active={hasHeader} title={t('v.csv.header')} className={vo(1, true)} onClick={() => setHasHeader((h) => !h)} />
        <Label className={vo(2, true)}>{t('v.csv.rows', { n: table.rows.length.toLocaleString(), d: delim })}</Label>
        <ToolButton icon="pi-arrow-right-arrow-left" title={t('v.grid.wrap')} className={vo(3, true)} active={wrap} onClick={() => setWrap((w) => !w)} />
        <FindButton find={gf} className={vo(4, true)} />
      </ViewerControls>
      {data.errors.length > 0 && <p className="shrink-0 border-b border-line bg-amber-50 px-3 py-1 text-xs text-amber-900">{t('v.csv.warn', { n: data.errors.length, msg: data.errors[0].message, row: data.errors[0].row + 1 })}</p>}
      <div className="min-h-0 flex-1"><DataGrid rows={table.rows} header={table.header} wrap={wrap} find={gf.highlight} /></div>
    </div>
  );
}
