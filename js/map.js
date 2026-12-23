/**
 * Dual-mode interactive map:
 * 1) Uses Leaflet + OpenStreetMap tiles when online and CDN loads.
 * 2) Automatically renders an interactive, high-craft SVG Heritage Map fallback
 *    when offline (zero blank boxes during weak-internet pitches!).
 */
(function (global) {
  let leafletMap = null;
  let leafletMarkers = [];
  let leafletRoute = null;
  let currentCityKey = null;

  function esc(str) {
    return String(str).replace(/[&<>"']/g, (c) =>
      ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])
    );
  }

  function hasLeaflet() {
    return typeof global.L !== 'undefined' && typeof global.L.map === 'function';
  }

  function destroyLeaflet() {
    if (leafletMap) {
      try {
        leafletMap.remove();
      } catch (e) {
        /* ignore */
      }
      leafletMap = null;
      leafletMarkers = [];
      leafletRoute = null;
      currentCityKey = null;
    }
  }

  /**
   * Renders an interactive geographic SVG map scaled accurately from real lat/lng.
   */
  function renderOfflineSvgMap(container, sites, opts) {
    const { getCrowdMeta, onSelectSite, highlightRoute, cityLabel } = opts;
    const W = 640;
    const H = 380;
    const padX = 72;
    const padY = 62;

    const lats = sites.map((s) => s.coords.lat);
    const lngs = sites.map((s) => s.coords.lng);
    const minLat = Math.min(...lats);
    const maxLat = Math.max(...lats);
    const minLng = Math.min(...lngs);
    const maxLng = Math.max(...lngs);

    const spanLat = Math.max(0.012, maxLat - minLat);
    const spanLng = Math.max(0.012, maxLng - minLng);

    const project = (c) => {
      const x = padX + ((c.lng - minLng) / spanLng) * (W - padX * 2);
      const y = padY + (1 - (c.lat - minLat) / spanLat) * (H - padY * 2);
      return { x, y };
    };

    const pts = sites.map((s) => ({ site: s, p: project(s.coords), meta: getCrowdMeta(s) }));

    // Avoid overlapping labels when Amber & Jaigarh sit close on the ridge
    for (let i = 0; i < pts.length; i++) {
      for (let j = i + 1; j < pts.length; j++) {
        const dx = pts[j].p.x - pts[i].p.x;
        const dy = pts[j].p.y - pts[i].p.y;
        const dist = Math.hypot(dx, dy);
        if (dist < 46) {
          pts[i].p.x -= 18;
          pts[j].p.x += 22;
          pts[j].p.y += 8;
        }
      }
    }

    let routeSvg = '';
    if (highlightRoute) {
      const a = pts.find((x) => x.site.id === highlightRoute.fromId);
      const b = pts.find((x) => x.site.id === highlightRoute.toId);
      if (a && b) {
        routeSvg = `
          <line x1="${a.p.x}" y1="${a.p.y}" x2="${b.p.x}" y2="${b.p.y}"
            stroke="#15803D" stroke-width="3" stroke-dasharray="6 5" opacity="0.9"/>
        `;
      }
    }

    // Subtle contour & grid lines inspired by heritage cartography
    let gridSvg = '';
    for (let gx = 80; gx < W; gx += 80) {
      gridSvg += `<line x1="${gx}" y1="0" x2="${gx}" y2="${H}" stroke="#E6DDD0" stroke-width="1"/>`;
    }
    for (let gy = 76; gy < H; gy += 76) {
      gridSvg += `<line x1="0" y1="${gy}" x2="${W}" y2="${gy}" stroke="#E6DDD0" stroke-width="1"/>`;
    }

    const pinsSvg = pts
      .map(({ site, p, meta }, idx) => {
        const labelY = p.y > H - 70 ? p.y - 26 : p.y + 32;
        const pulse =
          meta.level === 'high'
            ? `<circle cx="${p.x}" cy="${p.y}" r="22" fill="${meta.color}" opacity="0.18" class="svg-pulse"/>`
            : '';
        return `
          <g class="svg-map-pin" data-site-id="${esc(site.id)}" role="button" tabindex="0" aria-label="${esc(site.name)} - ${meta.pct}% ${meta.label}">
            ${pulse}
            <circle cx="${p.x}" cy="${p.y}" r="14" fill="${meta.color}" stroke="#FFFFFF" stroke-width="3" filter="url(#pinShadow)"/>
            <text x="${p.x}" y="${p.y + 4}" text-anchor="middle" font-size="9.5" font-weight="700" fill="#FFFFFF">${meta.level === 'closed' ? '✕' : meta.pct}</text>
            <g transform="translate(${p.x}, ${labelY})">
              <rect x="${-Math.min(78, Math.max(48, site.shortName.length * 4 + 14))}" y="-11"
                width="${Math.min(156, Math.max(96, site.shortName.length * 8 + 28))}" height="22"
                rx="6" fill="#FFFFFF" fill-opacity="0.96" stroke="${meta.border}" stroke-width="1.2"/>
              <text x="0" y="3.5" text-anchor="middle" font-size="11" font-weight="600" fill="#1F2937">${esc(site.shortName)}</text>
            </g>
            ${idx < 0 ? '' : ''}
          </g>
        `;
      })
      .join('');

    container.innerHTML = `
      <div class="svg-map-shell">
        <div class="svg-map-badge">
          <span class="dot-live"></span> ${esc(cityLabel || 'Rajasthan')} Heritage Map · Coordinate Plot (Offline-Ready)
        </div>
        <svg viewBox="0 0 ${W} ${H}" class="svg-map" role="img" aria-label="Interactive heritage site map">
          <defs>
            <filter id="pinShadow" x="-40%" y="-40%" width="180%" height="180%">
              <feDropShadow dx="0" dy="2" stdDeviation="2.5" flood-color="#1F2937" flood-opacity="0.22"/>
            </filter>
          </defs>
          <rect width="${W}" height="${H}" fill="#F6F0E6"/>
          <!-- Decorative Aravalli/desert contour -->
          <path d="M-20,${H * 0.72} Q${W * 0.25},${H * 0.56} ${W * 0.52},${H * 0.68} T${W + 30},${H * 0.54} L${W + 30},${H + 20} L-20,${H + 20} Z" fill="#EFE5D6" opacity="0.7"/>
          <path d="M-20,${H * 0.25} Q${W * 0.3},${H * 0.14} ${W * 0.62},${H * 0.28} T${W + 20},${H * 0.18} L${W + 20},0 L-20,0 Z" fill="#E9DEC9" opacity="0.45"/>
          ${gridSvg}
          ${routeSvg}
          ${pinsSvg}
        </svg>
        <div class="map-legend-bar">
          <span><i style="background:#15803D"></i> Low (&lt;50%)</span>
          <span><i style="background:#B45309"></i> Moderate (50–80%)</span>
          <span><i style="background:#B91C1C"></i> High (&gt;80%)</span>
          <span><i style="background:#475569"></i> Closed</span>
        </div>
      </div>
    `;

    container.querySelectorAll('.svg-map-pin').forEach((pin) => {
      const id = pin.getAttribute('data-site-id');
      pin.addEventListener('click', () => onSelectSite && onSelectSite(id));
      pin.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onSelectSite && onSelectSite(id);
        }
      });
    });
  }

  /**
   * Public render entry: uses Leaflet + OSM when available, else SVG heritage plot.
   */
  function renderMap(containerId, sites, opts = {}) {
    const container = document.getElementById(containerId);
    if (!container || !sites || sites.length === 0) return;

    const { getCrowdMeta, onSelectSite, highlightRoute, cityKey, cityLabel } = opts;

    // If Leaflet didn't load (offline or blocked CDN), use crisp SVG fallback
    if (!hasLeaflet()) {
      destroyLeaflet();
      renderOfflineSvgMap(container, sites, opts);
      return;
    }

    // Attempt Leaflet render
    try {
      const L = global.L;
      const hostId = containerId + '-leaflet';
      let host = document.getElementById(hostId);
      const needsInit = !host || !leafletMap || !container.contains(host);

      if (needsInit) {
        destroyLeaflet();
        container.innerHTML = `
          <div class="leaflet-wrap">
            <div id="${hostId}" class="leaflet-canvas"></div>
            <div class="map-legend-bar">
              <span><i style="background:#15803D"></i> Low (&lt;50%)</span>
              <span><i style="background:#B45309"></i> Moderate (50–80%)</span>
              <span><i style="background:#B91C1C"></i> High (&gt;80%)</span>
              <span><i style="background:#475569"></i> Closed</span>
            </div>
          </div>
        `;
        host = document.getElementById(hostId);
        leafletMap = L.map(host, {
          scrollWheelZoom: false,
          attributionControl: true
        });
        const tileLayer = L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
          maxZoom: 18,
          attribution: '&copy; OpenStreetMap'
        });
        // Graceful fallback if tiles fail to load offline
        let tileErrs = 0;
        tileLayer.on('tileerror', () => {
          tileErrs++;
          if (tileErrs >= 3) {
            destroyLeaflet();
            renderOfflineSvgMap(container, sites, opts);
          }
        });
        tileLayer.addTo(leafletMap);
      }

      // Clear previous markers & route
      leafletMarkers.forEach((m) => leafletMap.removeLayer(m));
      leafletMarkers = [];
      if (leafletRoute) {
        leafletMap.removeLayer(leafletRoute);
        leafletRoute = null;
      }

      const bounds = [];
      sites.forEach((s) => {
        const meta = getCrowdMeta(s);
        const iconHtml = `
          <div class="lf-pin lf-pin-${meta.level}" style="background:${meta.color};">
            <span>${meta.level === 'closed' ? '✕' : meta.pct + '%'}</span>
          </div>
        `;
        const icon = L.divIcon({
          html: iconHtml,
          className: 'lf-pin-wrap',
          iconSize: [44, 28],
          iconAnchor: [22, 14]
        });
        const marker = L.marker([s.coords.lat, s.coords.lng], { icon }).addTo(leafletMap);
        marker.bindPopup(`
          <div class="lf-popup">
            <strong>${esc(s.name)}</strong>
            <div style="margin:4px 0;">
              <span class="badge badge-${meta.level}">${meta.level === 'closed' ? 'Closed' : `${meta.label} · ${meta.pct}%`}</span>
            </div>
            <div style="font-size:12px;color:#4B5563;margin-bottom:6px;">
              ${s.open ? `${s.currentVisitors.toLocaleString()} / ${s.capacity.toLocaleString()} (simulated)` : 'Currently closed'}
            </div>
            <button type="button" class="btn btn-sm btn-primary" onclick="window.App.navigate('site/${esc(s.id)}')">Open Guide</button>
          </div>
        `);
        marker.on('click', () => {
          if (onSelectSite && opts.openPopupOnly !== true) {
            // Let popup open first on map click; button inside popup navigates
          }
        });
        leafletMarkers.push(marker);
        bounds.push([s.coords.lat, s.coords.lng]);
      });

      if (highlightRoute) {
        const fromSite = sites.find((s) => s.id === highlightRoute.fromId);
        const toSite = sites.find((s) => s.id === highlightRoute.toId);
        if (fromSite && toSite) {
          leafletRoute = L.polyline(
            [
              [fromSite.coords.lat, fromSite.coords.lng],
              [toSite.coords.lat, toSite.coords.lng]
            ],
            { color: '#15803D', weight: 3.5, dashArray: '8 6' }
          ).addTo(leafletMap);
        }
      }

      if (currentCityKey !== cityKey && bounds.length > 0) {
        if (bounds.length === 1) {
          leafletMap.setView(bounds[0], 13);
        } else {
          leafletMap.fitBounds(bounds, { padding: [46, 46], maxZoom: 14 });
        }
        currentCityKey = cityKey;
      }
      setTimeout(() => {
        if (leafletMap) leafletMap.invalidateSize();
      }, 120);
    } catch (err) {
      destroyLeaflet();
      renderOfflineSvgMap(container, sites, { ...opts, cityLabel });
    }
  }

  global.HeritageMap = { renderMap, destroyLeaflet };
})(window);
