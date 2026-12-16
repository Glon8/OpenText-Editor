import { useEffect, useMemo, useRef, useState } from 'react';
import { useT } from '../../lib/settings.jsx';

const ROW_H = 26, NUM_W = 48;
export const colName = (i) => { let s = ''; for (let n = i + 1; n > 0; n = Math.floor((n - 1) / 26)) s = String.fromCharCode(65 + ((n - 1) % 26)) + s; return s; };

/** Read-only, row-virtualised table shared by the spreadsheet and CSV viewers. */
export default function DataGrid({ rows, header = null, widths = [], defaultWidth = 120 }) {
  const t = useT();
  const box = useRef(null), raf = useRef(0);
  const [view, setView] = useState({ top: 0, h: 600 });
  const cols = useMemo(() => Math.max(header?.length || 0, ...rows.slice(0, 5000).map((r) => r.length), 1), [rows, header]);
  useEffect(() => {
    const el = box.current; if (!el) return;
    const ro = new ResizeObserver(() => setView((v) => ({ ...v, h: el.clientHeight })));
    ro.observe(el); return () => ro.disconnect();
  }, []);
  const onScroll = (e) => { const t = e.currentTarget.scrollTop; cancelAnimationFrame(raf.current); raf.current = requestAnimationFrame(() => setView((v) => ({ ...v, top: t }))); };
  const start = Math.max(0, Math.floor(view.top / ROW_H) - 12), end = Math.min(rows.length, Math.ceil((view.top + view.h) / ROW_H) + 12);
  const w = (c) => widths[c] || defaultWidth;
  const total = NUM_W + Array.from({ length: cols }, (_, c) => w(c)).reduce((a, b) => a + b, 0);
  const slice = rows.slice(start, end);
  const th = 'sticky top-0 z-10 border-b border-r border-line bg-chrome px-2 text-left text-[11px] font-medium text-mute';
  return (
    <div ref={box} onScroll={onScroll} className="h-full overflow-auto bg-paper" tabIndex={0} aria-label={t('v.grid.table')}>
      <table className="border-separate border-spacing-0 text-[13px]" style={{ tableLayout: 'fixed', width: total }}>
        <colgroup><col style={{ width: NUM_W }} />{Array.from({ length: cols }, (_, c) => <col key={c} style={{ width: w(c) }} />)}</colgroup>
        <thead><tr style={{ height: ROW_H }}>
          <th className={`${th} left-0 z-20`} />
          {Array.from({ length: cols }, (_, c) => <th key={c} className={`${th} truncate`}>{header ? header[c] ?? '' : colName(c)}</th>)}
        </tr></thead>
        <tbody>
          {start > 0 && <tr style={{ height: start * ROW_H }} />}
          {slice.map((r, i) => (
            <tr key={start + i} style={{ height: ROW_H }} className="hover:bg-accent/5">
              <td className="sticky left-0 border-b border-r border-line bg-chrome px-2 text-right text-[11px] tabular-nums text-mute">{start + i + 1}</td>
              {Array.from({ length: cols }, (_, c) => (
                <td key={c} dir="auto" title={String(r[c] ?? '')} className="truncate border-b border-r border-line/60 px-2">{r[c] ?? ''}</td>
              ))}
            </tr>
          ))}
          {end < rows.length && <tr style={{ height: (rows.length - end) * ROW_H }} />}
        </tbody>
      </table>
      {rows.length === 0 && <p className="p-6 text-sm text-mute">{t('v.grid.empty')}</p>}
    </div>
  );
}
