/**
 * Pure SVG Chart Renderers for Grand City Shopping Mall Dashboard & Reports.
 */
(function (global) {
  function renderRevenueBarChart(containerEl, series) {
    if (!containerEl) return;
    if (!series || series.length === 0) {
      containerEl.innerHTML = '<div class="empty-state">No revenue data available yet.</div>';
      return;
    }

    const width = 560;
    const height = 240;
    const padL = 54;
    const padR = 16;
    const padT = 20;
    const padB = 34;
    const plotW = width - padL - padR;
    const plotH = height - padT - padB;

    const maxVal = Math.max(
      1000,
      ...series.map((d) => Math.max(d.paid || 0, d.pending || 0, (d.paid || 0) + (d.pending || 0)))
    );
    const niceMax = Math.ceil(maxVal / 5000) * 5000 || 5000;

    let gridLines = '';
    for (let i = 0; i <= 4; i++) {
      const y = padT + (plotH * i) / 4;
      const val = Math.round(niceMax * (1 - i / 4));
      const label = val >= 1000 ? `$${(val / 1000).toFixed(0)}k` : `$${val}`;
      gridLines += `
        <line x1="${padL}" y1="${y}" x2="${width - padR}" y2="${y}" stroke="#e2e8f0" stroke-dasharray="3 3" />
        <text x="${padL - 8}" y="${y + 4}" text-anchor="end" font-size="11" fill="#64748b">${label}</text>
      `;
    }

    const groupW = plotW / series.length;
    const barW = Math.min(24, groupW * 0.28);

    const bars = series
      .map((d, idx) => {
        const cx = padL + groupW * idx + groupW / 2;
        const paidH = ((d.paid || 0) / niceMax) * plotH;
        const pendH = ((d.pending || 0) / niceMax) * plotH;
        const paidY = padT + plotH - paidH;
        const pendY = padT + plotH - pendH;

        return `
          <g>
            <rect x="${cx - barW - 2}" y="${paidY}" width="${barW}" height="${Math.max(paidH, 2)}" rx="4" fill="#10b981">
              <title>${d.label} Paid: ${MallStore.formatCurrency(d.paid)}</title>
            </rect>
            <rect x="${cx + 2}" y="${pendY}" width="${barW}" height="${Math.max(pendH, 2)}" rx="4" fill="#f59e0b">
              <title>${d.label} Pending: ${MallStore.formatCurrency(d.pending)}</title>
            </rect>
            <text x="${cx}" y="${height - 10}" text-anchor="middle" font-size="11.5" font-weight="600" fill="#475569">${MallStore.escapeHTML(d.label)}</text>
          </g>
        `;
      })
      .join('');

    containerEl.innerHTML = `
      <svg viewBox="0 0 ${width} ${height}" width="100%" style="max-height:250px;display:block;">
        ${gridLines}
        ${bars}
      </svg>
      <div style="display:flex;gap:18px;justify-content:center;margin-top:6px;font-size:12px;color:#475569;">
        <span style="display:inline-flex;align-items:center;gap:6px;"><span style="width:10px;height:10px;border-radius:3px;background:#10b981;display:inline-block;"></span> Paid Revenue</span>
        <span style="display:inline-flex;align-items:center;gap:6px;"><span style="width:10px;height:10px;border-radius:3px;background:#f59e0b;display:inline-block;"></span> Pending Dues</span>
      </div>
    `;
  }

  function renderDonutChart(containerEl, segments, centerTitle, centerSub) {
    if (!containerEl) return;
    const total = segments.reduce((acc, s) => acc + s.value, 0);
    const size = 164;
    const r = 60;
    const cx = size / 2;
    const cy = size / 2;
    const circ = 2 * Math.PI * r;

    let offset = 0;
    const arcs = total > 0
      ? segments
          .filter((s) => s.value > 0)
          .map((s) => {
            const dash = (s.value / total) * circ;
            const el = `
              <circle
                cx="${cx}" cy="${cy}" r="${r}"
                fill="none"
                stroke="${s.color}"
                stroke-width="20"
                stroke-dasharray="${dash} ${circ - dash}"
                stroke-dashoffset="${-offset}"
                transform="rotate(-90 ${cx} ${cy})"
              >
                <title>${s.label}: ${s.value}</title>
              </circle>
            `;
            offset += dash;
            return el;
          })
          .join('')
      : `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="#e2e8f0" stroke-width="20" />`;

    const legend = segments
      .map(
        (s) => `
      <div class="legend-row">
        <span class="legend-label">
          <span class="legend-swatch" style="background:${s.color}"></span>
          ${MallStore.escapeHTML(s.label)}
        </span>
        <strong>${s.value}</strong>
      </div>`
      )
      .join('');

    containerEl.innerHTML = `
      <div class="donut-layout">
        <svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" style="flex-shrink:0;">
          ${arcs}
          <text x="${cx}" y="${cy - 2}" text-anchor="middle" font-size="22" font-weight="800" fill="#0f172a">${MallStore.escapeHTML(centerTitle)}</text>
          <text x="${cx}" y="${cy + 16}" text-anchor="middle" font-size="11" fill="#64748b">${MallStore.escapeHTML(centerSub)}</text>
        </svg>
        <div class="donut-legend">${legend}</div>
      </div>
    `;
  }

  global.Charts = {
    renderRevenueBarChart,
    renderDonutChart
  };
})(window);
