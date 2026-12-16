// Pure geometry for dropdown panels: open upward when there is not enough room below, keep the panel inside
// the window horizontally, and cap its height when neither side fits it.
export function fitPanel({ trigger, panelH, panelLeft, panelRight, dx = 0, vw, vh, margin = 8, gap = 4 }) {
  const need = panelH + gap, below = vh - trigger.bottom - margin, above = trigger.top - margin;
  const flip = need > below && above > below, avail = flip ? above : below;
  const maxH = need > avail ? Math.max(80, avail - gap) : null;
  const l0 = panelLeft - dx, r0 = panelRight - dx;
  let nx = 0;
  if (r0 > vw - margin) nx = vw - margin - r0;
  if (l0 + nx < margin) nx = margin - l0;
  return { flip, dx: Math.round(nx), maxH: maxH && Math.round(maxH) };
}
