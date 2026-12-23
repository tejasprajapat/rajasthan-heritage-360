/**
 * Crisp, interactive SVG chart renderers (Recharts-style aesthetic).
 * Zero build step and 100% offline-ready so charts never fail during a live pitch.
 */
(function (global) {
  function esc(str) {
    return String(str).replace(/[&<>"']/g, (c) =>
      ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])
    );
  }

  /**
   * Radial occupancy gauge for Site Detail & Dashboard cards.
   */
  function renderGauge(pct, levelColor, label, size = 136) {
    const clamped = Math.max(0, Math.min(100, pct));
    const r = 52;
    const stroke = 11;
    const c = 2 * Math.PI * r;
    const arcLen = c * 0.75; // 270 deg sweep
    const dash = (clamped / 100) * arcLen;
    return `
      <div class="gauge-wrap" style="width:${size}px;height:${size}px;">
        <svg viewBox="0 0 130 130" width="${size}" height="${size}">
          <circle cx="65" cy="65" r="${r}" fill="none" stroke="#E8E1D7" stroke-width="${stroke}"
            stroke-dasharray="${arcLen} ${c}" stroke-linecap="round"
            transform="rotate(135 65 65)" />
          <circle cx="65" cy="65" r="${r}" fill="none" stroke="${levelColor}" stroke-width="${stroke}"
            stroke-dasharray="${dash} ${c}" stroke-linecap="round"
            transform="rotate(135 65 65)"
            style="transition: stroke-dasharray 0.55s cubic-bezier(.22,1,.36,1), stroke 0.3s;" />
        </svg>
        <div class="gauge-center">
          <span class="gauge-pct tabular" style="color:${levelColor};">${pct}%</span>
          <span class="gauge-lbl">${esc(label)}</span>
        </div>
      </div>
    `;
  }

  /**
   * Hourly Footfall Trend Line + Area Chart with 50% Watch and 80% Alert thresholds.
   */
  function renderHourlyChart(series, capacity, opts = {}) {
    const W = opts.width || 620;
    const H = opts.height || 248;
    const padL = 46;
    const padR = 20;
    const padT = 22;
    const padB = 34;
    const plotW = W - padL - padR;
    const plotH = H - padT - padB;

    const maxData = Math.max(capacity * 1.08, ...series.map((d) => d.visitors), 100);
    const yMax = Math.ceil(maxData / 100) * 100;

    const xOf = (i) => padL + (series.length > 1 ? (i / (series.length - 1)) * plotW : plotW / 2);
    const yOf = (v) => padT + plotH - (Math.max(0, v) / yMax) * plotH;

    const y80 = yOf(capacity * 0.8);
    const y50 = yOf(capacity * 0.5);

    const pts = series.map((d, i) => ({ x: xOf(i), y: yOf(d.visitors), ...d }));
    const linePath = pts
      .map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
      .join(' ');
    const areaPath =
      linePath +
      ` L ${pts[pts.length - 1].x.toFixed(1)} ${(padT + plotH).toFixed(1)}` +
      ` L ${pts[0].x.toFixed(1)} ${(padT + plotH).toFixed(1)} Z`;

    const ticks = 4;
    let gridLines = '';
    for (let t = 0; t <= ticks; t++) {
      const val = Math.round((yMax / ticks) * t);
      const y = yOf(val);
      gridLines += `
        <line x1="${padL}" y1="${y}" x2="${W - padR}" y2="${y}" stroke="#E7E2DC" stroke-width="1"/>
        <text x="${padL - 8}" y="${y + 4}" text-anchor="end" font-size="11" fill="#6B7280">${val.toLocaleString()}</text>
      `;
    }

    const gradId = opts.gradId || 'rh-area-grad';
    const strokeCol = opts.strokeColor || '#1F3A5F';

    let dots = '';
    let xLabels = '';
    pts.forEach((p, idx) => {
      const dotColor = p.visitors > capacity * 0.8 ? '#B91C1C' : p.visitors >= capacity * 0.5 ? '#B45309' : '#15803D';
      const activeRing = p.isNow
        ? `<circle cx="${p.x}" cy="${p.y}" r="9" fill="${dotColor}" fill-opacity="0.18"/>`
        : '';
      dots += `
        <g class="chart-pt" data-label="${esc(p.label)}" data-val="${p.visitors}" data-pct="${Math.round((p.visitors / capacity) * 100)}">
          ${activeRing}
          <circle cx="${p.x}" cy="${p.y}" r="${p.isNow ? 5.2 : 3.8}" fill="${dotColor}" stroke="#FFFFFF" stroke-width="2"/>
          <title>${esc(p.label)}: ${p.visitors.toLocaleString()} simulated visitors (${Math.round((p.visitors / capacity) * 100)}%)</title>
        </g>
      `;
      xLabels += `
        <text x="${p.x}" y="${H - 10}" text-anchor="middle" font-size="11" font-weight="${p.isNow ? '700' : '500'}" fill="${p.isNow ? '#1F2937' : '#6B7280'}">
          ${esc(p.label)}${p.isNow ? ' •' : ''}
        </text>
      `;
      if (idx === 0) void 0;
    });

    const nowPt = pts.find((p) => p.isNow);
    const nowMarker = nowPt
      ? `<line x1="${nowPt.x}" y1="${padT}" x2="${nowPt.x}" y2="${padT + plotH}" stroke="#1F3A5F" stroke-opacity="0.22" stroke-dasharray="3 3"/>
         <text x="${nowPt.x}" y="${padT - 7}" text-anchor="middle" font-size="10" font-weight="700" fill="#1F3A5F">NOW</text>`
      : '';

    return `
      <svg class="rh-chart" viewBox="0 0 ${W} ${H}" width="100%" role="img" aria-label="Simulated hourly footfall trend chart">
        <defs>
          <linearGradient id="${gradId}" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="${strokeCol}" stop-opacity="0.22"/>
            <stop offset="100%" stop-color="${strokeCol}" stop-opacity="0.02"/>
          </linearGradient>
        </defs>
        ${gridLines}
        <line x1="${padL}" y1="${y80}" x2="${W - padR}" y2="${y80}" stroke="#B91C1C" stroke-width="1.3" stroke-dasharray="5 4"/>
        <text x="${W - padR - 4}" y="${Math.max(12, y80 - 5)}" text-anchor="end" font-size="10" font-weight="600" fill="#B91C1C">80% Alert</text>
        <line x1="${padL}" y1="${y50}" x2="${W - padR}" y2="${y50}" stroke="#B45309" stroke-width="1.2" stroke-dasharray="4 4"/>
        <text x="${W - padR - 4}" y="${Math.max(24, y50 - 5)}" text-anchor="end" font-size="10" font-weight="600" fill="#B45309">50% Watch</text>
        ${nowMarker}
        <path d="${areaPath}" fill="url(#${gradId})"/>
        <path d="${linePath}" fill="none" stroke="${strokeCol}" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"/>
        ${dots}
        ${xLabels}
      </svg>
    `;
  }

  /**
   * Horizontal Site Capacity Comparison Bar Chart (Dashboard).
   */
  function renderComparisonBars(sites, getCrowdMeta) {
    const sorted = sites.slice().sort((a, b) => {
      const ma = getCrowdMeta(a);
      const mb = getCrowdMeta(b);
      if (!a.open && b.open) return 1;
      if (a.open && !b.open) return -1;
      return mb.ratio - ma.ratio;
    });

    const rows = sorted
      .map((s) => {
        const meta = getCrowdMeta(s);
        const w = Math.min(100, meta.pct);
        return `
          <div class="cmp-row" data-site-id="${esc(s.id)}">
            <div class="cmp-label">
              <span class="cmp-name">${esc(s.name)}</span>
              <span class="cmp-city">${esc(s.cityName)}</span>
            </div>
            <div class="cmp-track">
              <div class="cmp-thresh cmp-thresh-50" title="50% Watch threshold"></div>
              <div class="cmp-thresh cmp-thresh-80" title="80% Alert threshold"></div>
              <div class="cmp-fill" style="width:${w}%;background:${meta.color};"></div>
            </div>
            <div class="cmp-stat tabular">
              <span class="badge badge-${meta.level}">${meta.level === 'closed' ? 'Closed' : `${meta.pct}% ${meta.label}`}</span>
            </div>
          </div>
        `;
      })
      .join('');

    return `
      <div class="cmp-chart">
        ${rows}
        <div class="cmp-legend">
          <span><i style="background:#B45309"></i> 50% Watch line</span>
          <span><i style="background:#B91C1C"></i> 80% Alert line</span>
        </div>
      </div>
    `;
  }

  global.Charts = {
    renderGauge,
    renderHourlyChart,
    renderComparisonBars
  };
})(window);
