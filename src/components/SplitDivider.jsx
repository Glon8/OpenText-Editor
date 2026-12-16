import { useState } from 'react';

const EDGE = 48; // px past the minimum panel width that counts as dragging "completely" to one side
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));

export default function SplitDivider({ containerRef, ratio, onRatio, minPx, onCollapse }) {
  const [state, setState] = useState(null); // null | 'drag' | 'edge'
  const pos = (e) => { const r = containerRef.current.getBoundingClientRect(); return { x: e.clientX - r.left, w: r.width }; };
  const classify = (x, w) => (x < minPx - EDGE ? 'markdown' : x > w - minPx + EDGE ? 'plain' : null);
  const down = (e) => { e.preventDefault(); e.currentTarget.setPointerCapture(e.pointerId); setState('drag'); document.body.style.cursor = 'col-resize'; document.body.style.userSelect = 'none'; };
  const move = (e) => {
    if (!state) return;
    const { x, w } = pos(e);
    setState(classify(x, w) ? 'edge' : 'drag');
    if (w > minPx * 2) onRatio(clamp(x, minPx, w - minPx) / w);
  };
  const up = (e) => {
    const { x, w } = pos(e); const target = classify(x, w);
    document.body.style.cursor = ''; document.body.style.userSelect = ''; setState(null);
    if (target) onCollapse(target); // far left: source collapses -> rendered Markdown mode; far right: preview collapses -> plain/source mode
  };
  const key = (e) => {
    const d = e.key === 'ArrowLeft' ? -0.03 : e.key === 'ArrowRight' ? 0.03 : 0;
    if (d) { e.preventDefault(); const w = containerRef.current.getBoundingClientRect().width; onRatio(clamp(ratio + d, minPx / w, 1 - minPx / w)); }
  };
  return (
    <div role="separator" aria-orientation="vertical" aria-label="Resize source and preview" aria-valuenow={Math.round(ratio * 100)} tabIndex={0}
      title="Drag to resize. Drag fully to a side to switch to a single panel."
      onPointerDown={down} onPointerMove={move} onPointerUp={up} onKeyDown={key}
      className="group relative z-10 cursor-col-resize touch-none bg-line outline-none transition-colors hover:bg-accent/60 focus-visible:bg-accent">
      <span className={`absolute inset-y-0 -left-1 -right-1 transition-colors ${state === 'edge' ? 'bg-accent/50' : state ? 'bg-accent/25' : ''}`} />
    </div>
  );
}
