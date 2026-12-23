/**
 * Rajasthan Heritage 360° — Main Application Controller & Screen Renderers
 * Zero-build, reactive, offline-resilient clickable prototype.
 */
(function () {
  const I = window.Icons;
  const { createStore, getCrowdMeta } = window.HeritageStore;
  let store = null;
  let activeRoute = { view: 'home', param: null };
  let isSpeaking = false;
  let speechTimer = null;
  let toastTimeout = null;
  let dashCityFilter = 'all';

  function esc(str) {
    return String(str == null ? '' : str).replace(/[&<>"']/g, (c) =>
      ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])
    );
  }

  function parseHash() {
    const raw = (window.location.hash || '#/').replace(/^#\/?/, '');
    const parts = raw.split('/').filter(Boolean);
    if (parts.length === 0) return { view: 'home', param: null };
    if (parts[0] === 'explore') return { view: 'explore', param: parts[1] || null };
    if (parts[0] === 'site' && parts[1]) return { view: 'site', param: parts[1] };
    if (parts[0] === 'alternatives') return { view: 'alternatives', param: parts[1] || null };
    if (parts[0] === 'dashboard') return { view: 'dashboard', param: null };
    return { view: 'home', param: null };
  }

  function navigate(path) {
    stopAudio();
    const target = '#/' + path.replace(/^#?\/?/, '');
    if (window.location.hash === target) {
      activeRoute = parseHash();
      syncModeWithRoute();
      renderAll();
    } else {
      window.location.hash = target;
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function syncModeWithRoute() {
    if (!store) return;
    const s = store.getState();
    if (activeRoute.view === 'dashboard' && s.activeMode !== 'authority') {
      s.activeMode = 'authority';
    } else if (activeRoute.view !== 'dashboard' && s.activeMode !== 'tourist') {
      s.activeMode = 'tourist';
    }
    document.body.classList.toggle('mode-authority', s.activeMode === 'authority');
  }

  function crowdBadge(meta, useHindi = false) {
    const lbl = useHindi ? meta.labelHi : meta.label;
    if (meta.level === 'closed') {
      return `<span class="badge badge-closed"><span class="badge-dot"></span>${esc(lbl)}</span>`;
    }
    return `<span class="badge badge-${meta.level}"><span class="badge-dot"></span>${esc(lbl)} · ${meta.pct}%</span>`;
  }

  function stopAudio() {
    isSpeaking = false;
    if (speechTimer) {
      clearTimeout(speechTimer);
      speechTimer = null;
    }
    if ('speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
      } catch (e) {
        /* ignore */
      }
    }
  }

  function toggleAudio(site) {
    if (!site || !site.audio) return;
    if (isSpeaking) {
      stopAudio();
      renderMain();
      return;
    }
    const lang = store.getState().siteLang[site.id] || 'en';
    const text = lang === 'hi' ? site.audio.scriptHi : site.audio.scriptEn;
    isSpeaking = true;
    renderMain();

    if ('speechSynthesis' in window) {
      try {
        const utter = new SpeechSynthesisUtterance(text);
        utter.lang = lang === 'hi' ? 'hi-IN' : 'en-IN';
        utter.rate = 0.96;
        utter.onend = () => {
          isSpeaking = false;
          renderMain();
        };
        utter.onerror = () => {
          isSpeaking = false;
          renderMain();
        };
        window.speechSynthesis.speak(utter);
        return;
      } catch (e) {
        /* fallback to simulated playback timer */
      }
    }
    speechTimer = setTimeout(() => {
      isSpeaking = false;
      renderMain();
    }, 12000);
  }

  function showToast(entry) {
    if (!entry) return;
    const wrap = document.getElementById('toast-wrap');
    if (!wrap) return;
    const el = document.createElement('div');
    el.className = `toast ${entry.type || 'info'}`;
    el.innerHTML = `
      <div>${entry.type === 'high' ? I.alertTriangle('icon-sm') : entry.type === 'low' ? I.checkCircle('icon-sm') : I.bell('icon-sm')}</div>
      <div>${esc(entry.message)}</div>
    `;
    wrap.innerHTML = '';
    wrap.appendChild(el);
    if (toastTimeout) clearTimeout(toastTimeout);
    toastTimeout = setTimeout(() => {
      if (el.parentNode) el.remove();
    }, 4500);
  }

  /* ---------- TOPBAR & MOBILE NAV ---------- */
  function renderTopbar() {
    const s = store.getState();
    const alerts = store.getAlerts();
    const highCount = alerts.filter((a) => a.severity === 'high').length;
    const v = activeRoute.view;

    const topbar = document.getElementById('topbar');
    topbar.innerHTML = `
      <div class="topbar-inner">
        <button type="button" class="brand" onclick="App.navigate('')">
          <span class="brand-mark">${I.compass('icon-lg')}</span>
          <span>
            <span class="brand-title">Rajasthan Heritage 360°</span>
            <span class="brand-sub">Crowd-Aware Discovery &amp; Authority Intelligence</span>
          </span>
        </button>

        <nav class="nav-links" aria-label="Primary navigation">
          <button type="button" class="nav-link ${v === 'home' ? 'active' : ''}" onclick="App.navigate('')">${I.home('icon-sm')} Home</button>
          <button type="button" class="nav-link ${v === 'explore' ? 'active' : ''}" onclick="App.navigate('explore')">${I.map('icon-sm')} Explore</button>
          <button type="button" class="nav-link ${v === 'alternatives' ? 'active' : ''}" onclick="App.navigate('alternatives')">${I.sparkles('icon-sm')} Alternatives</button>
          <button type="button" class="nav-link ${v === 'dashboard' ? 'active' : ''}" onclick="App.navigate('dashboard')">
            ${I.barChart('icon-sm')} Dashboard
            ${highCount > 0 ? `<span class="nav-badge" title="${highCount} active high-crowd alerts">${highCount}</span>` : ''}
          </button>
        </nav>

        <div class="topbar-actions">
          <button type="button" class="btn btn-secondary btn-sm btn-qr-top" onclick="App.openQrScanner('jaigarh-fort')" title="Open QR Guide Scanner">
            ${I.qrCode('icon-sm')} <span>Scan QR</span>
          </button>
          <div class="mode-switch" role="group" aria-label="Switch perspective">
            <button type="button" class="mode-btn ${s.activeMode === 'tourist' ? 'active' : ''}" data-mode="tourist" onclick="App.switchMode('tourist')">
              ${I.compass('icon-sm')} <span>Tourist</span>
            </button>
            <button type="button" class="mode-btn ${s.activeMode === 'authority' ? 'active' : ''}" data-mode="authority" onclick="App.switchMode('authority')">
              ${I.shield('icon-sm')} <span>Authority</span>
            </button>
          </div>
        </div>
      </div>
    `;

    const mnav = document.getElementById('mobile-nav');
    mnav.innerHTML = `
      <button type="button" class="${v === 'home' ? 'active' : ''}" onclick="App.navigate('')">${I.home('icon')}<span>Home</span></button>
      <button type="button" class="${v === 'explore' ? 'active' : ''}" onclick="App.navigate('explore')">${I.map('icon')}<span>Explore</span></button>
      <button type="button" class="${v === 'alternatives' ? 'active' : ''}" onclick="App.navigate('alternatives')">${I.sparkles('icon')}<span>Alternatives</span></button>
      <button type="button" class="${v === 'dashboard' ? 'active' : ''}" onclick="App.navigate('dashboard')">${I.barChart('icon')}<span>Alerts${highCount ? ` (${highCount})` : ''}</span></button>
    `;
  }

  /* ---------- SCREEN 1: HOME ---------- */
  function renderHome() {
    const s = store.getState();
    const totals = store.getTotals('all');
    const cityCards = s.cities
      .map((city) => {
        const list = store.getSitesByCity(city.id);
        const lead = list[0];
        const ct = store.getTotals(city.id);
        return `
          <button type="button" class="card city-card" onclick="App.pickCityAndExplore('${esc(city.id)}')">
            <div class="city-card-img">
              <img src="${esc(lead.image)}" alt="${esc(city.name)} heritage view" />
              <div class="media-overlay-badge">
                ${ct.highCount > 0 ? `<span class="badge badge-high"><span class="badge-dot"></span>${ct.highCount} High alert</span>` : `<span class="badge badge-low"><span class="badge-dot"></span>${ct.avgPct}% avg · Simulated</span>`}
              </div>
            </div>
            <div class="city-card-body">
              <div style="font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:.06em;color:var(--terracotta);">${esc(city.nickname)}</div>
              <h3 style="font-family:var(--font-display);font-size:21px;margin:2px 0 4px;">${esc(city.name)}</h3>
              <p style="margin:0 0 8px;font-size:12.5px;color:var(--text-muted);">${esc(city.tagline)}</p>
              <div style="font-size:12px;font-weight:600;color:var(--indigo);display:inline-flex;align-items:center;gap:5px;">
                ${list.length} heritage sites ${I.arrowRight('icon-sm')}
              </div>
            </div>
          </button>
        `;
      })
      .join('');

    return `
      <section class="hero">
        <img class="hero-bg" src="assets/images/amber-fort.jpg" alt="Amber Fort overlooking Maota Lake in Jaipur" />
        <div class="hero-scrim"></div>
        <div class="hero-content">
          <div>
            <span class="hero-kicker">${I.sparkles('icon-sm')} Preliminary Design Prototype · 23 Dec 2026</span>
            <h1 class="hero-title">Discover Rajasthan without the rush.</h1>
            <p class="hero-desc">
              One platform linking tourist discovery with heritage footfall intelligence. Check simulated crowd levels, get redirected to quieter gems, and monitor pressure alerts live.
            </p>
            <div class="hero-cta-row">
              <button type="button" class="btn btn-primary btn-lg" onclick="App.startGuidedDemo()">
                ${I.zap('icon')} Run 3-Minute Demo
              </button>
              <button type="button" class="btn btn-secondary btn-lg" onclick="App.navigate('dashboard')">
                ${I.shield('icon')} Authority Dashboard
              </button>
            </div>
            <div class="hero-stats tabular">
              <div class="hero-stat">
                <strong>9 Sites</strong>
                <span>Jaipur · Jodhpur · Bikaner</span>
              </div>
              <div class="hero-stat">
                <strong>${totals.totalVisitors.toLocaleString()}</strong>
                <span>Current visitors (simulated)</span>
              </div>
              <div class="hero-stat">
                <strong>${totals.highCount}</strong>
                <span>Active high-crowd alerts</span>
              </div>
            </div>
          </div>

          <div class="planner-card">
            <h2 class="planner-title">Plan your heritage visit</h2>
            <p class="planner-sub">Your choices power crowd-aware alternative ranking.</p>

            <span class="field-label">1. Choose city</span>
            <div class="city-select-grid">
              ${s.cities
                .map(
                  (c) => `
                <button type="button" class="city-opt ${s.prefs.city === c.id ? 'active' : ''}" onclick="App.setPrefCity('${esc(c.id)}')">
                  <strong>${esc(c.name)}</strong>
                  <span>${store.getSitesByCity(c.id).length} sites</span>
                </button>`
                )
                .join('')}
            </div>

            <span class="field-label">2. Interests</span>
            <div class="chip-group">
              ${s.interests
                .map(
                  (it) => `
                <button type="button" class="chip ${s.prefs.selectedInterests.includes(it.id) ? 'active' : ''}" onclick="App.toggleInterest('${esc(it.id)}')">
                  ${esc(it.shortLabel)}
                </button>`
                )
                .join('')}
            </div>

            <span class="field-label">3. Available time</span>
            <div class="chip-group">
              ${s.timeOptions
                .map(
                  (t) => `
                <button type="button" class="chip ${s.prefs.timeAvailable === t.id ? 'active' : ''}" onclick="App.setPrefTime('${esc(t.id)}')">
                  ${esc(t.label)} <span style="opacity:.7;font-weight:500;">· ${esc(t.detail)}</span>
                </button>`
                )
                .join('')}
            </div>

            <button type="button" class="btn btn-primary btn-block" style="margin-top:18px;" onclick="App.navigate('explore')">
              Explore ${esc((s.cities.find((c) => c.id === s.prefs.city) || {}).name || 'Sites')} ${I.arrowRight('icon-sm')}
            </button>
          </div>
        </div>
      </section>

      <section class="home-section">
        <div class="section-header">
          <h2 class="section-title">Three heritage cities</h2>
          <span class="sim-tag">${I.info('icon-sm')} Crowd badges use simulated values</span>
        </div>
        <div class="city-cards">${cityCards}</div>
      </section>

      <section class="home-section">
        <div class="section-header">
          <h2 class="section-title">How the closed loop works</h2>
          <button type="button" class="btn btn-ghost btn-sm" onclick="App.openDemoDrawer()">Open Demo Control ${I.sliders('icon-sm')}</button>
        </div>
        <div class="loop-grid">
          <div class="card loop-card">
            <div class="loop-num">1</div>
            <h4>Detect Pressure</h4>
            <p>Simulated visitor counts are divided by illustrative comfortable capacity to label Low, Moderate or High.</p>
          </div>
          <div class="card loop-card">
            <div class="loop-num">2</div>
            <h4>Alert Authorities</h4>
            <p>Crossing 80% instantly raises an alert on the dashboard with comparison bars and hourly trend shifts.</p>
          </div>
          <div class="card loop-card">
            <div class="loop-num">3</div>
            <h4>Redirect Tourists</h4>
            <p>Open, uncrowded sites in the same city are ranked by free capacity, interest match, closeness and time fit.</p>
          </div>
          <div class="card loop-card">
            <div class="loop-num">4</div>
            <h4>Empower Communities</h4>
            <p>QR guides and example local listings help visitors discover lesser-known sites and nearby artisans.</p>
          </div>
        </div>
      </section>
    `;
  }

  /* ---------- SCREEN 2: EXPLORE ---------- */
  function renderExplore() {
    const s = store.getState();
    const cityObj = s.cities.find((c) => c.id === s.prefs.city) || s.cities[0];
    let list = store.getSitesByCity(cityObj.id);
    if (s.selectedCrowdFilter !== 'all') {
      list = list.filter((site) => getCrowdMeta(site).level === s.selectedCrowdFilter);
    }

    const allCitySites = store.getSitesByCity(cityObj.id);
    const cityHighSites = allCitySites.filter((site) => getCrowdMeta(site).level === 'high');

    const alertStrip = cityHighSites.length
      ? `
      <div class="alert-callout alert-callout-high" style="margin:0 0 16px;">
        <div style="display:flex;align-items:center;gap:10px;">
          ${I.alertTriangle('icon-lg')}
          <div>
            <strong>High crowd detected at ${esc(cityHighSites[0].name)} (${getCrowdMeta(cityHighSites[0]).pct}% · simulated)</strong>
            <div style="font-size:13px;">Skip the queue — see ranked open alternatives in ${esc(cityObj.name)}.</div>
          </div>
        </div>
        <button type="button" class="btn btn-danger btn-sm" onclick="App.openAlternatives('${esc(cityHighSites[0].id)}')">
          View Alternatives ${I.arrowRight('icon-sm')}
        </button>
      </div>`
      : '';

    const cardsHtml = list.length
      ? list
          .map((site) => {
            const meta = getCrowdMeta(site);
            return `
              <article class="card site-card ${meta.level === 'high' ? 'is-high' : ''}">
                <div class="site-card-media">
                  <img src="${esc(site.image)}" alt="${esc(site.name)}" />
                  <div class="media-overlay-badge">${crowdBadge(meta)}</div>
                  ${site.featured ? `<span class="media-flag">★ Full Verified Guide</span>` : ''}
                </div>
                <div class="site-card-body">
                  <div class="site-card-head">
                    <div>
                      <h3 class="site-card-title">${esc(site.name)}</h3>
                      <div class="site-card-meta">
                        <span>${esc(site.categoryLabel)}</span>
                        <span>·</span>
                        <span>${I.clock('icon-sm')} ${site.avgVisitHours} hr avg</span>
                        ${site.hindi ? `<span>·</span><span style="color:var(--indigo);font-weight:600;">हिन्दी + Audio</span>` : ''}
                      </div>
                    </div>
                  </div>
                  <p class="site-card-desc">${esc(site.summary)}</p>
                  <div class="occ-meter">
                    <div class="occ-row tabular">
                      <span>${site.open ? `<strong>${site.currentVisitors.toLocaleString()}</strong> / ${site.capacity.toLocaleString()} visitors` : 'Temporarily closed'}</span>
                      <span class="sim-tag">Simulated</span>
                    </div>
                    <div class="occ-bar">
                      <i style="width:${Math.min(100, meta.pct)}%;background:${meta.color};"></i>
                    </div>
                  </div>
                  <div class="site-card-actions">
                    <button type="button" class="btn btn-primary btn-sm" onclick="App.navigate('site/${esc(site.id)}')">
                      Open Guide ${I.arrowRight('icon-sm')}
                    </button>
                    ${
                      meta.level === 'high'
                        ? `<button type="button" class="btn btn-danger btn-sm" onclick="App.openAlternatives('${esc(site.id)}')">See Alternatives</button>`
                        : `<button type="button" class="btn btn-secondary btn-sm" onclick="App.openAlternatives('${esc(site.id)}')">Nearby Options</button>`
                    }
                  </div>
                </div>
              </article>
            `;
          })
          .join('')
      : `<div class="card empty-state"><p>No sites match the selected crowd filter in ${esc(cityObj.name)}.</p><button type="button" class="btn btn-secondary btn-sm" onclick="App.setCrowdFilter('all')">Show all sites</button></div>`;

    return `
      <div class="page-head">
        <div>
          <span class="eyebrow">${I.mapPin('icon-sm')} Tourist View · Explore</span>
          <h1 class="page-title">${esc(cityObj.name)} Heritage Sites</h1>
          <p class="page-desc">
            Interests: <strong>${esc(s.prefs.selectedInterests.map((id) => (s.interests.find((x) => x.id === id) || {}).shortLabel || id).join(', '))}</strong>
            · Time: <strong>${esc((s.timeOptions.find((t) => t.id === s.prefs.timeAvailable) || {}).label || '')}</strong>
            <button type="button" class="btn btn-ghost btn-sm" onclick="App.navigate('')" style="margin-left:4px;">Change</button>
          </p>
        </div>
        <button type="button" class="btn btn-secondary btn-sm" onclick="App.openDemoDrawer()">
          ${I.sliders('icon-sm')} Simulate Crowd Rush
        </button>
      </div>

      ${alertStrip}

      <div class="filter-bar">
        <div class="filter-group">
          <div class="seg" role="tablist" aria-label="Filter by city">
            ${s.cities
              .map(
                (c) => `<button type="button" class="${cityObj.id === c.id ? 'active' : ''}" onclick="App.setPrefCity('${esc(c.id)}')">${esc(c.name)}</button>`
              )
              .join('')}
          </div>
          <div class="seg" role="group" aria-label="Filter by crowd level">
            <button type="button" class="${s.selectedCrowdFilter === 'all' ? 'active' : ''}" onclick="App.setCrowdFilter('all')">All</button>
            <button type="button" class="${s.selectedCrowdFilter === 'low' ? 'active' : ''}" onclick="App.setCrowdFilter('low')">Low</button>
            <button type="button" class="${s.selectedCrowdFilter === 'moderate' ? 'active' : ''}" onclick="App.setCrowdFilter('moderate')">Moderate</button>
            <button type="button" class="${s.selectedCrowdFilter === 'high' ? 'active' : ''}" onclick="App.setCrowdFilter('high')">High</button>
          </div>
        </div>
        <div class="seg" role="group" aria-label="View layout">
          <button type="button" class="${s.exploreView === 'split' ? 'active' : ''}" onclick="App.setExploreView('split')">Split</button>
          <button type="button" class="${s.exploreView === 'list' ? 'active' : ''}" onclick="App.setExploreView('list')">${I.list('icon-sm')} List</button>
          <button type="button" class="${s.exploreView === 'map' ? 'active' : ''}" onclick="App.setExploreView('map')">${I.map('icon-sm')} Map</button>
        </div>
      </div>

      <div class="explore-grid view-${esc(s.exploreView)}">
        <div class="explore-list-col">
          <div class="site-list">${cardsHtml}</div>
        </div>
        <div class="explore-map-col">
          <div class="card map-card" id="explore-map-container"></div>
          <p style="font-size:11.5px;color:var(--text-soft);margin:8px 4px 0;">
            Map pins reflect live simulated occupancy. Uses OpenStreetMap via Leaflet when online, or an offline coordinate plot automatically.
          </p>
        </div>
      </div>
    `;
  }

  /* ---------- SCREEN 3: SITE DETAIL ---------- */
  function renderSiteDetail(siteId) {
    const site = store.getSite(siteId) || store.getSite('amber-fort');
    const s = store.getState();
    const meta = getCrowdMeta(site);
    const hasHindi = Boolean(site.hindi);
    const lang = hasHindi && s.siteLang[site.id] === 'hi' ? 'hi' : 'en';
    const isHi = lang === 'hi';
    const recs = store.getRecommendations(site.id);
    const qrPayload = window.location.href.split('#')[0] + '#/site/' + site.id;

    const title = isHi ? site.hindi.name : site.name;
    const catLbl = isHi ? site.hindi.categoryLabel : site.categoryLabel;
    const summary = isHi ? site.hindi.summary : site.summary;
    const timings = isHi ? site.hindi.timings : site.timings;
    const bestTime = isHi ? site.hindi.bestTime : site.bestTime;
    const history = isHi ? site.hindi.history : site.history;
    const highlights = isHi ? site.hindi.highlights : site.highlights;
    const tip = isHi ? site.hindi.visitorTip : site.visitorTip;

    const callout =
      meta.level === 'high' && recs.length > 0
        ? `
        <div class="alert-callout alert-callout-high">
          <div style="display:flex;align-items:center;gap:10px;">
            ${I.alertTriangle('icon-lg')}
            <div>
              <strong>${esc(title)} is currently crowded (${meta.pct}% · simulated)</strong>
              <div style="font-size:13px;">Recommended alternative: <strong>${esc(recs[0].site.name)}</strong> (${recs[0].meta.pct}% ${recs[0].meta.label}) — ${esc(recs[0].reasonText)}.</div>
            </div>
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;">
            <button type="button" class="btn btn-danger btn-sm" onclick="App.openAlternatives('${esc(site.id)}')">Compare Alternatives</button>
            <button type="button" class="btn btn-success btn-sm" onclick="App.redirectAndOpen('${esc(site.id)}', '${esc(recs[0].site.id)}')">Go to ${esc(recs[0].site.shortName)}</button>
          </div>
        </div>`
        : meta.level === 'low'
        ? `
        <div class="alert-callout alert-callout-low">
          <div style="display:flex;align-items:center;gap:10px;">
            ${I.checkCircle('icon-lg')}
            <div>
              <strong>${isHi ? 'अभी घूमने के लिए उपयुक्त समय है' : 'Comfortable crowd level right now'} (${meta.pct}% · simulated)</strong>
              <div style="font-size:13px;">${isHi ? 'अन्य किलों की तुलना में यहाँ कतारें बहुत कम हैं।' : 'Relaxed visitor flow with shorter queues across courtyards.'}</div>
            </div>
          </div>
        </div>`
        : '';

    const audioHtml = site.audio
      ? `
      <div class="audio-card">
        <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;">
          <div style="display:flex;align-items:center;gap:8px;">
            ${I.volume('icon')}
            <div>
              <div style="font-size:11px;text-transform:uppercase;letter-spacing:.06em;color:#FDE68A;font-weight:700;">
                ${isHi ? 'ऑडियो गाइड (प्रोटोटाइप)' : 'Digital Audio Guide (F8 Prototype)'}
              </div>
              <div style="font-weight:700;font-size:15px;">${esc(site.audio.title)}</div>
            </div>
          </div>
          <span style="font-size:12px;opacity:.85;">${esc(site.audio.duration)} · ${isHi ? 'हिन्दी' : 'English'}</span>
        </div>
        <div class="audio-controls">
          <button type="button" class="audio-play-btn" onclick="App.toggleAudio('${esc(site.id)}')" aria-label="${isSpeaking ? 'Pause narration' : 'Play narration'}">
            ${isSpeaking ? I.pause('icon') : I.play('icon')}
          </button>
          <div class="waveform ${isSpeaking ? 'playing' : ''}" aria-hidden="true">
            ${Array.from({ length: 24 }, (_, idx) => `<span style="animation-delay:${(idx % 6) * 0.12}s;"></span>`).join('')}
          </div>
        </div>
        <div class="audio-script">
          ${esc(isHi ? site.audio.scriptHi : site.audio.scriptEn)}
        </div>
        <div style="font-size:11px;opacity:.72;margin-top:8px;">Uses your browser's built-in voice synthesizer (offline-friendly).</div>
      </div>`
      : '';

    return `
      <div style="padding-top:16px;display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;">
        <button type="button" class="btn btn-ghost btn-sm" onclick="App.navigate('explore')">
          ${I.arrowLeft('icon-sm')} Back to Explore
        </button>
        <div style="display:flex;gap:8px;flex-wrap:wrap;">
          <button type="button" class="btn btn-secondary btn-sm" onclick="App.openAlternatives('${esc(site.id)}')">
            ${I.sparkles('icon-sm')} Nearby Alternatives
          </button>
          <button type="button" class="btn btn-secondary btn-sm" onclick="App.openDemoDrawer('${esc(site.id)}')">
            ${I.sliders('icon-sm')} Adjust Footfall
          </button>
        </div>
      </div>

      <section class="detail-hero">
        <img src="${esc(site.image)}" alt="${esc(title)}" />
        <div class="detail-hero-scrim"></div>
        <div class="detail-hero-body">
          <div>
            <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
              ${crowdBadge(meta, isHi)}
              <span class="badge" style="background:rgba(255,255,255,0.18);color:#fff;border-color:rgba(255,255,255,0.3);">${esc(site.cityName)} · ${esc(catLbl)}</span>
              ${site.featured ? `<span class="badge" style="background:#C68B2C;color:#1E1B18;">Verified Content</span>` : ''}
            </div>
            <h1>${esc(title)}</h1>
            <p style="margin:0;color:rgba(255,255,255,0.88);max-width:660px;font-size:15px;">${esc(summary)}</p>
          </div>
          ${
            hasHindi
              ? `<div class="lang-toggle" role="group" aria-label="Language toggle">
                  <button type="button" class="${!isHi ? 'active' : ''}" onclick="App.setSiteLang('${esc(site.id)}','en')">English</button>
                  <button type="button" class="${isHi ? 'active' : ''}" onclick="App.setSiteLang('${esc(site.id)}','hi')">हिन्दी</button>
                </div>`
              : ''
          }
        </div>
      </section>

      ${callout}

      <div class="detail-grid">
        <div class="detail-main-col">
          ${audioHtml}

          <div class="card card-pad">
            <h2 style="font-family:var(--font-display);font-size:22px;margin:0 0 14px;">
              ${isHi ? 'आगंतुक जानकारी' : 'Visitor Information'}
            </h2>
            <div class="info-grid">
              <div class="info-box">
                <div class="info-box-label">${I.clock('icon-sm')} ${isHi ? 'खुलने का समय' : 'Timings'}</div>
                <div class="info-box-val">${esc(timings)}</div>
              </div>
              <div class="info-box">
                <div class="info-box-label">${I.sun('icon-sm')} ${isHi ? 'घूमने का सर्वोत्तम समय' : 'Best Time to Visit'}</div>
                <div class="info-box-val">${esc(bestTime)}</div>
              </div>
            </div>

            <div style="margin-top:14px;">
              <div class="info-box-label" style="margin-bottom:4px;">${I.ticket('icon-sm')} ${isHi ? site.hindi.ticketsLabel : 'Ticket Information'}</div>
              <table class="ticket-table tabular">
                <tr><td>Indian Adult</td><td>${esc(site.tickets.indianAdult)}</td></tr>
                <tr><td>Indian Student / Concession</td><td>${esc(site.tickets.indianStudent)}</td></tr>
                <tr><td>Foreign Adult</td><td>${esc(site.tickets.foreignAdult)}</td></tr>
                <tr><td>Foreign Student / Child</td><td>${esc(site.tickets.foreignStudent)}</td></tr>
              </table>
              <p style="font-size:12px;color:var(--text-muted);margin:10px 0 4px;">${esc(site.tickets.compositeNote)}</p>
              <p style="font-size:12px;color:var(--text-soft);margin:0;">${esc(site.tickets.freeNote)}</p>
              <div style="margin-top:10px;font-size:11.5px;color:var(--indigo);display:flex;align-items:center;gap:5px;flex-wrap:wrap;">
                ${I.checkCircle('icon-sm')} Source: <strong>${esc(site.officialSource)}</strong>
                <a href="${esc(site.officialUrl)}" target="_blank" rel="noopener noreferrer" style="display:inline-flex;align-items:center;gap:3px;">Official Portal ${I.externalLink('icon-sm')}</a>
              </div>
            </div>
          </div>

          <div class="card card-pad">
            <h2 style="font-family:var(--font-display);font-size:22px;margin:0 0 12px;">
              ${isHi ? 'इतिहास एवं प्रमुख आकर्षण' : 'History & Highlights'}
            </h2>
            ${history.map((p) => `<p style="margin:0 0 10px;font-size:14px;color:var(--text-muted);">${esc(p)}</p>`).join('')}
            <h3 style="font-size:14px;margin:16px 0 8px;color:var(--text);">${isHi ? 'मुख्य विशेषताएँ' : 'Architectural Highlights'}</h3>
            <ul style="margin:0;padding-left:18px;font-size:13.5px;color:var(--text-muted);display:grid;gap:6px;">
              ${highlights.map((h) => `<li>${esc(h)}</li>`).join('')}
            </ul>
            <div style="margin-top:14px;padding:11px 14px;background:var(--gold-soft);border:1px solid #F3DCAA;border-radius:10px;font-size:13px;color:#78350F;">
              <strong>${isHi ? 'सुझाव:' : 'Smart Tip:'}</strong> ${esc(tip)}
            </div>
          </div>

          <div class="card card-pad">
            <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;margin-bottom:12px;">
              <h2 style="font-family:var(--font-display);font-size:21px;margin:0;display:flex;align-items:center;gap:8px;">
                ${I.store('icon')} ${isHi ? 'स्थानीय गाइड और कारीगर' : 'Local Guides & Artisans'}
              </h2>
              <span class="example-tag">Example listings</span>
            </div>
            ${site.localExperiences
              .map(
                (ex) => `
              <div class="exp-item">
                <div class="exp-head">
                  <div>
                    <strong style="font-size:14px;">${esc(ex.name)}</strong>
                    <div style="font-size:12px;color:var(--text-soft);">${esc(ex.role)}</div>
                  </div>
                  <span style="font-size:12px;font-weight:700;color:var(--terracotta);white-space:nowrap;">${esc(ex.price)}</span>
                </div>
                <p style="margin:4px 0 0;font-size:13px;color:var(--text-muted);">${esc(ex.detail)}</p>
              </div>`
              )
              .join('')}
            <p style="font-size:11.5px;color:var(--text-soft);margin:10px 0 0;">
              F7 Prototype Notice: Local providers shown above are sample example listings illustrating community tourism discovery.
            </p>
          </div>
        </div>

        <div class="detail-side-col">
          <div class="card card-pad" style="text-align:center;">
            <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:6px;">
              <strong style="font-size:13.5px;">Live Crowd Status</strong>
              <span class="sim-tag">Simulated</span>
            </div>
            ${window.Charts.renderGauge(meta.pct, meta.color, meta.label)}
            <div class="tabular" style="font-size:15px;font-weight:700;margin-top:4px;">
              ${site.open ? `${site.currentVisitors.toLocaleString()} / ${site.capacity.toLocaleString()} visitors` : 'Site Closed'}
            </div>
            <div style="font-size:11.5px;color:var(--text-soft);margin-top:2px;">
              Illustrative comfortable capacity (not official limit)
            </div>
            <div style="margin-top:12px;font-size:12px;padding:8px 10px;border-radius:9px;background:${meta.bg};color:${meta.color};border:1px solid ${meta.border};font-weight:600;">
              Dashboard Action: ${esc(meta.action)}
            </div>
          </div>

          <div class="card card-pad">
            <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:8px;">
              <strong style="font-size:13.5px;">Today's Hourly Pattern</strong>
              <span class="sim-tag">Simulated</span>
            </div>
            ${window.Charts.renderHourlyChart(
              s.hourLabels.map((lbl, idx) => ({
                label: lbl,
                visitors: site.hourlyFootfall[idx] || 0,
                isNow: idx === store.currentHourIndex
              })),
              site.capacity,
              { width: 380, height: 210, gradId: 'detail-grad-' + site.id }
            )}
          </div>

          <div class="card card-pad qr-card">
            <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:4px;">
              <strong style="font-size:13.5px;display:inline-flex;align-items:center;gap:5px;">${I.qrCode('icon-sm')} On-Site QR Guide</strong>
              <span class="sim-tag">F6 Flow</span>
            </div>
            <p style="font-size:12px;color:var(--text-muted);margin:4px 0 8px;">
              Scan at the entrance board to jump straight to this guide.
            </p>
            <div class="qr-frame">
              ${window.QR.renderQRSvg(qrPayload, { size: 154 })}
            </div>
            <div style="font-size:11px;color:var(--text-soft);margin-bottom:10px;word-break:break-all;">#/site/${esc(site.id)}</div>
            <button type="button" class="btn btn-indigo btn-sm btn-block" onclick="App.openQrScanner('${esc(site.id)}')">
              ${I.camera('icon-sm')} Simulate QR Scan
            </button>
          </div>
        </div>
      </div>
    `;
  }

  /* ---------- SCREEN 4: ALTERNATIVES ---------- */
  function renderAlternatives(paramId) {
    const s = store.getState();
    const sourceId = paramId || s.selectedSourceSiteId || 'amber-fort';
    const source = store.getSite(sourceId) || store.getSite('amber-fort');
    const sourceMeta = getCrowdMeta(source);
    const recs = store.getRecommendations(source.id);

    const cards = recs.length
      ? recs
          .map(
            (r, idx) => `
          <article class="card alt-card ${idx === 0 ? 'is-top' : ''}">
            <div class="alt-media">
              <img src="${esc(r.site.image)}" alt="${esc(r.site.name)}" />
              <span class="rank-pill">${idx === 0 ? '★ Top Alternative' : `#${idx + 1} Match`}</span>
              <span class="score-pill tabular">Score ${r.scorePct}/100</span>
            </div>
            <div class="alt-body">
              <div style="display:flex;align-items:flex-start;justify-content:space-between;gap:8px;">
                <div>
                  <h3 style="font-family:var(--font-display);font-size:21px;margin:0;line-height:1.15;">${esc(r.site.name)}</h3>
                  <div style="font-size:12px;color:var(--text-soft);margin-top:3px;">
                    ${esc(r.site.categoryLabel)} · ${r.distanceKm.toFixed(1)} km (~${r.driveMins} min) · ${r.site.avgVisitHours} hr visit
                  </div>
                </div>
                ${crowdBadge(r.meta)}
              </div>

              <div class="reason-box">
                ${I.checkCircle('icon-sm')}
                <span>${esc(r.reasonText)}</span>
              </div>

              <div class="score-breakdown tabular">
                <div class="sb-row">
                  <span>Free capacity (0.4)</span>
                  <div class="sb-bar"><i style="width:${Math.round(r.breakdown.freeCapacity * 100)}%;background:#15803D;"></i></div>
                  <strong>${r.breakdown.freeCapacity.toFixed(2)}</strong>
                </div>
                <div class="sb-row">
                  <span>Interest match (0.3)</span>
                  <div class="sb-bar"><i style="width:${Math.round(r.breakdown.interestMatch * 100)}%;background:#B84A27;"></i></div>
                  <strong>${r.breakdown.interestMatch.toFixed(2)}</strong>
                </div>
                <div class="sb-row">
                  <span>Closeness (0.2)</span>
                  <div class="sb-bar"><i style="width:${Math.round(r.breakdown.closeness * 100)}%;background:#1F3A5F;"></i></div>
                  <strong>${r.breakdown.closeness.toFixed(2)}</strong>
                </div>
                <div class="sb-row">
                  <span>Time fit (0.1)</span>
                  <div class="sb-bar"><i style="width:${Math.round(r.breakdown.timeFit * 100)}%;background:#C68B2C;"></i></div>
                  <strong>${r.breakdown.timeFit.toFixed(2)}</strong>
                </div>
              </div>

              <div style="font-size:11.5px;color:var(--text-soft);">
                ${r.site.currentVisitors.toLocaleString()} / ${r.site.capacity.toLocaleString()} visitors (simulated) · Rechecked live before suggesting
              </div>

              <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:auto;padding-top:4px;">
                <button type="button" class="btn btn-primary btn-sm" style="flex:1;" onclick="App.redirectAndOpen('${esc(source.id)}', '${esc(r.site.id)}')">
                  Redirect Here ${I.arrowRight('icon-sm')}
                </button>
                <button type="button" class="btn btn-secondary btn-sm" onclick="App.openQrScanner('${esc(r.site.id)}')" title="Open QR Guide">
                  ${I.qrCode('icon-sm')} QR
                </button>
              </div>
            </div>
          </article>
        `
          )
          .join('')
      : `<div class="card empty-state">
          <p><strong>No uncrowded open alternatives available in ${esc(source.cityName)} right now.</strong></p>
          <p style="font-size:13px;">Every other open site in this city is currently above 80% capacity or closed. Try resetting simulated values in Demo Control.</p>
          <button type="button" class="btn btn-secondary btn-sm" onclick="App.resetDemo()">Reset Baseline</button>
        </div>`;

    return `
      <div class="page-head">
        <div>
          <span class="eyebrow">${I.sparkles('icon-sm')} Rule-Based Recommendation Engine</span>
          <h1 class="page-title">Quieter Alternatives</h1>
          <p class="page-desc">Automatically excludes closed sites and sites above 80% occupancy. Re-scores instantly whenever footfall changes.</p>
        </div>
        <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
          <label for="alt-source-select" style="font-size:12px;font-weight:700;color:var(--text-muted);">Compare from:</label>
          <select id="alt-source-select" class="btn btn-secondary btn-sm" onchange="App.selectAltSource(this.value)">
            ${s.sites
              .map(
                (x) => `<option value="${esc(x.id)}" ${x.id === source.id ? 'selected' : ''}>${esc(x.name)} (${x.cityName}) — ${getCrowdMeta(x).pct}%</option>`
              )
              .join('')}
          </select>
        </div>
      </div>

      <div class="source-banner ${sourceMeta.level === 'high' ? 'is-high' : ''}">
        <div style="display:flex;align-items:center;gap:14px;">
          <img src="${esc(source.image)}" alt="${esc(source.name)}" style="width:72px;height:56px;object-fit:cover;border-radius:10px;" />
          <div>
            <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
              <strong style="font-size:16px;">${esc(source.name)}</strong>
              ${crowdBadge(sourceMeta)}
              <span class="sim-tag">Simulated</span>
            </div>
            <div style="font-size:13px;color:var(--text-muted);margin-top:2px;">
              ${source.open ? `${source.currentVisitors.toLocaleString()} / ${source.capacity.toLocaleString()} visitors` : 'Closed'} · Showing up to 3 open, non-crowded alternatives in ${esc(source.cityName)}.
            </div>
          </div>
        </div>
        ${
          sourceMeta.level !== 'high'
            ? `<button type="button" class="btn btn-danger btn-sm" onclick="App.triggerRush('${esc(source.id)}')">${I.zap('icon-sm')} Simulate Rush Here</button>`
            : `<span style="font-size:12.5px;font-weight:700;color:var(--high);display:inline-flex;align-items:center;gap:5px;">${I.alertTriangle('icon-sm')} Redirection Active</span>`
        }
      </div>

      <div class="alt-grid">${cards}</div>

      <div class="card map-card" style="margin-top:18px;" id="alt-map-container"></div>

      <div class="formula-card">
        <strong>Recommendation Formula (Preliminary Design Report):</strong><br/>
        <code>Score = 0.4 × free capacity + 0.3 × interest match + 0.2 × closeness + 0.1 × time fit</code>
        <div style="margin-top:4px;font-size:12px;opacity:.9;">
          Each input is scaled 0 to 1. Sites that are closed or above 80% occupancy are strictly filtered out before scoring to avoid crowding the alternative.
        </div>
      </div>
    `;
  }

  /* ---------- SCREEN 5: AUTHORITY DASHBOARD ---------- */
  function renderDashboard() {
    const s = store.getState();
    const totals = store.getTotals(dashCityFilter);
    const filteredSites = store.getSitesByCity(dashCityFilter);
    const alerts = store.getAlerts().filter((a) => dashCityFilter === 'all' || a.site.city === dashCityFilter);
    const hourly = store.getCityHourlySeries(dashCityFilter);

    const alertRows = alerts.length
      ? alerts
          .map(
            (a) => `
          <div class="alert-item ${a.severity}">
            <div class="alert-item-head">
              <strong style="font-size:14px;">${esc(a.site.name)} <span style="font-weight:500;font-size:12px;opacity:.8;">(${esc(a.site.cityName)})</span></strong>
              ${crowdBadge(a.meta)}
            </div>
            <div style="font-size:12.5px;color:var(--text-muted);margin-bottom:8px;">
              ${a.site.currentVisitors.toLocaleString()} / ${a.site.capacity.toLocaleString()} simulated · Action: <strong>${esc(a.meta.action)}</strong>
              ${a.topAlternative ? `<br/>Suggest diverting incoming groups → <strong>${esc(a.topAlternative.site.name)}</strong> (${a.topAlternative.meta.pct}% ${a.topAlternative.meta.label})` : ''}
            </div>
            <div style="display:flex;gap:6px;flex-wrap:wrap;">
              ${
                a.topAlternative
                  ? `<button type="button" class="btn btn-success btn-sm" onclick="App.acceptRedirection('${esc(a.site.id)}', '${esc(a.topAlternative.site.id)}')">Simulate Redirection</button>`
                  : ''
              }
              <button type="button" class="btn btn-secondary btn-sm" onclick="App.navigate('site/${esc(a.site.id)}')">Inspect Site</button>
              <button type="button" class="btn btn-ghost btn-sm" onclick="App.openDemoDrawer('${esc(a.site.id)}')">Adjust</button>
            </div>
          </div>`
          )
          .join('')
      : `<div class="empty-state" style="padding:26px 12px;">${I.checkCircle('icon-lg')}<p style="margin:6px 0 0;font-size:13px;">All open sites are comfortably below 50% capacity.</p></div>`;

    const tableRows = filteredSites
      .slice()
      .sort((a, b) => getCrowdMeta(b).ratio - getCrowdMeta(a).ratio)
      .map((site) => {
        const meta = getCrowdMeta(site);
        const topAlt = meta.level === 'high' ? store.getRecommendations(site.id)[0] : null;
        return `
          <tr>
            <td>
              <strong style="cursor:pointer;color:var(--indigo);" onclick="App.navigate('site/${esc(site.id)}')">${esc(site.name)}</strong>
              <div style="font-size:11.5px;color:var(--text-soft);">${esc(site.cityName)} · ${esc(site.categoryLabel)}</div>
            </td>
            <td class="tabular">${site.open ? `<strong>${site.currentVisitors.toLocaleString()}</strong>` : '—'}</td>
            <td class="tabular">${site.capacity.toLocaleString()} <span style="font-size:10.5px;color:var(--text-soft);">illus.</span></td>
            <td class="tabular">${crowdBadge(meta)}</td>
            <td style="font-size:12.5px;">
              ${esc(meta.action)}
              ${topAlt ? `<div style="font-size:11.5px;color:var(--low);font-weight:600;">→ ${esc(topAlt.site.shortName)} (${topAlt.meta.pct}%)</div>` : ''}
            </td>
            <td>
              <div style="display:flex;gap:5px;flex-wrap:wrap;">
                <button type="button" class="btn btn-secondary btn-sm" onclick="App.openDemoDrawer('${esc(site.id)}')">Control</button>
                <button type="button" class="btn btn-ghost btn-sm" onclick="App.toggleSiteOpen('${esc(site.id)}')" title="${site.open ? 'Close site' : 'Reopen site'}">
                  ${site.open ? I.lock('icon-sm') : I.check('icon-sm')}
                </button>
              </div>
            </td>
          </tr>
        `;
      })
      .join('');

    return `
      <div class="page-head">
        <div>
          <span class="eyebrow">${I.shield('icon-sm')} Government Authority View · Operations</span>
          <h1 class="page-title">Heritage Footfall Dashboard</h1>
          <p class="page-desc">
            Aggregated simulated visitor counts with zero personal tracking. Crossing 80% raises an alert and activates tourist redirection.
          </p>
        </div>
        <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;">
          <div class="seg" role="group" aria-label="Filter dashboard by city">
            <button type="button" class="${dashCityFilter === 'all' ? 'active' : ''}" onclick="App.setDashCity('all')">All Cities</button>
            ${s.cities
              .map(
                (c) => `<button type="button" class="${dashCityFilter === c.id ? 'active' : ''}" onclick="App.setDashCity('${esc(c.id)}')">${esc(c.name)}</button>`
              )
              .join('')}
          </div>
          <button type="button" class="btn btn-secondary btn-sm" onclick="App.exportCsv()">
            ${I.download('icon-sm')} Export CSV
          </button>
          <button type="button" class="btn btn-indigo btn-sm" onclick="App.openDemoDrawer()">
            ${I.sliders('icon-sm')} Demo Control
          </button>
        </div>
      </div>

      <div class="kpi-grid tabular">
        <div class="card kpi-card">
          <div class="kpi-label"><span>Current Visitors</span><span class="sim-tag">Simulated</span></div>
          <div class="kpi-value">${totals.totalVisitors.toLocaleString()}</div>
          <div class="kpi-foot">Across ${totals.siteCount - totals.closedCount} open sites</div>
        </div>
        <div class="card kpi-card">
          <div class="kpi-label"><span>Overall Utilization</span><span class="sim-tag">Illustrative</span></div>
          <div class="kpi-value" style="color:${totals.avgPct > 80 ? 'var(--high)' : totals.avgPct >= 50 ? 'var(--moderate)' : 'var(--low)'};">${totals.avgPct}%</div>
          <div class="kpi-foot">Of ${totals.totalCapacity.toLocaleString()} comfortable capacity</div>
        </div>
        <div class="card kpi-card ${totals.highCount > 0 ? 'is-alert' : ''}">
          <div class="kpi-label"><span>Active Alerts (&gt;80%)</span>${I.alertTriangle('icon-sm')}</div>
          <div class="kpi-value" style="color:${totals.highCount > 0 ? 'var(--high)' : 'var(--low)'};">${totals.highCount}</div>
          <div class="kpi-foot">${totals.highCount > 0 ? 'Redirection recommended' : 'No critical crowding'}</div>
        </div>
        <div class="card kpi-card">
          <div class="kpi-label"><span>Watchlist (50–80%)</span>${I.trendingUp('icon-sm')}</div>
          <div class="kpi-value" style="color:${totals.modCount > 0 ? 'var(--moderate)' : 'var(--text)'};">${totals.modCount}</div>
          <div class="kpi-foot">${totals.lowCount} Low · ${totals.closedCount} Closed</div>
        </div>
      </div>

      <div class="dash-grid">
        <div class="card card-pad">
          <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:10px;flex-wrap:wrap;">
            <div>
              <h2 style="font-family:var(--font-display);font-size:20px;margin:0;">Hourly Footfall Trend</h2>
              <div style="font-size:12px;color:var(--text-soft);">Aggregated across ${dashCityFilter === 'all' ? 'all 3 cities' : esc((s.cities.find((c) => c.id === dashCityFilter) || {}).name)} · updates live with Demo Control</div>
            </div>
            <span class="sim-tag">Simulated</span>
          </div>
          ${window.Charts.renderHourlyChart(hourly, totals.totalCapacity, { width: 640, height: 255, gradId: 'dash-trend-grad', strokeColor: '#1F3A5F' })}
        </div>

        <div class="card card-pad">
          <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:10px;">
            <h2 style="font-family:var(--font-display);font-size:20px;margin:0;">Alerts &amp; Watchlist</h2>
            <span class="badge ${totals.highCount > 0 ? 'badge-high' : 'badge-low'}">${alerts.length} active</span>
          </div>
          <div class="alert-list">${alertRows}</div>
        </div>
      </div>

      <div class="dash-grid">
        <div class="card card-pad">
          <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:14px;flex-wrap:wrap;">
            <h2 style="font-family:var(--font-display);font-size:20px;margin:0;">Site Occupancy Comparison</h2>
            <span class="sim-tag">Illustrative Capacities</span>
          </div>
          ${window.Charts.renderComparisonBars(filteredSites, getCrowdMeta)}
        </div>

        <div class="card card-pad">
          <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:10px;">
            <h2 style="font-family:var(--font-display);font-size:20px;margin:0;">Live Event Log</h2>
            <button type="button" class="btn btn-ghost btn-sm" onclick="App.resetDemo()">${I.refresh('icon-sm')} Reset</button>
          </div>
          <div class="feed-list">
            ${s.activityLog
              .map(
                (ev) => `<div class="feed-item ${esc(ev.type)}"><span class="feed-time tabular">${esc(ev.time)}</span>${esc(ev.message)}</div>`
              )
              .join('')}
          </div>
        </div>
      </div>

      <div class="card card-pad" style="margin-bottom:18px;">
        <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:12px;flex-wrap:wrap;">
          <h2 style="font-family:var(--font-display);font-size:20px;margin:0;">Site-by-Site Comparison Table</h2>
          <span class="sim-tag">Click site name to open guide</span>
        </div>
        <div class="table-wrap">
          <table class="data-table">
            <thead>
              <tr>
                <th>Monument</th>
                <th>Current (Sim.)</th>
                <th>Capacity (Illus.)</th>
                <th>Crowd Level</th>
                <th>Dashboard Action</th>
                <th>Quick Control</th>
              </tr>
            </thead>
            <tbody>${tableRows}</tbody>
          </table>
        </div>
      </div>

      <div class="card card-pad" style="background:var(--indigo-soft);border-color:#C8D4E5;">
        <div style="display:flex;align-items:flex-start;gap:12px;">
          ${I.info('icon-lg')}
          <div style="font-size:13px;color:var(--indigo-dark);">
            <strong>Pilot Readiness &amp; Privacy Note (from Design Report)</strong><br/>
            Real deployment would connect approved ticket counters, entry-gate sensors or aggregated camera counts under heritage authority supervision. Only aggregate site counts are collected — zero personal tracking or identity storage.
          </div>
        </div>
      </div>
    `;
  }

  /* ---------- PRESENTER DEMO CONTROL DRAWER ---------- */
  function renderDemoDrawer() {
    const s = store.getState();
    const drawer = document.getElementById('demo-drawer');
    const fab = document.getElementById('demo-fab');
    const fabIcon = document.getElementById('demo-fab-icon');
    fabIcon.innerHTML = I.sliders('icon-sm');
    fab.setAttribute('aria-expanded', s.demoPanelOpen ? 'true' : 'false');
    drawer.classList.toggle('open', s.demoPanelOpen);

    const focusSite = store.getSite(s.demoFocusSiteId) || store.getSite('amber-fort');
    const focusMeta = getCrowdMeta(focusSite);
    const maxSlider = Math.round(focusSite.capacity * 1.15);

    const scriptSteps = [
      { n: 1, text: 'Pick Jaipur · Forts · Half day', fn: "App.demoRunStep(1)" },
      { n: 2, text: 'Trigger rush at Amber Fort (Red)', fn: "App.demoRunStep(2)" },
      { n: 3, text: 'View Jaigarh Fort recommendation', fn: "App.demoRunStep(3)" },
      { n: 4, text: 'Scan QR → Open Jaigarh guide', fn: "App.demoRunStep(4)" },
      { n: 5, text: 'Review Authority Dashboard alert', fn: "App.demoRunStep(5)" }
    ];

    drawer.innerHTML = `
      <div class="demo-drawer-head">
        <div>
          <div style="font-weight:800;font-size:14px;display:flex;align-items:center;gap:6px;">${I.zap('icon-sm')} Presenter Demo Control</div>
          <div style="font-size:11px;opacity:.82;">Updates Tourist &amp; Dashboard views live</div>
        </div>
        <button type="button" class="btn btn-ghost btn-sm" style="color:#fff;padding:6px;" onclick="App.closeDemoDrawer()" aria-label="Close Demo Control">${I.x('icon')}</button>
      </div>
      <div class="demo-drawer-body">
        <div>
          <div class="demo-section-label">Quick Rush Presets</div>
          <div class="demo-quick-grid">
            <button type="button" class="btn btn-danger btn-sm" onclick="App.triggerRush('amber-fort')">Rush Amber Fort</button>
            <button type="button" class="btn btn-danger btn-sm" onclick="App.triggerRush('mehrangarh-fort')">Rush Mehrangarh</button>
            <button type="button" class="btn btn-secondary btn-sm" onclick="App.setSiteVisitorsPct('jaigarh-fort', 0.88)">Test Jaigarh High</button>
            <button type="button" class="btn btn-secondary btn-sm" onclick="App.resetDemo()">${I.refresh('icon-sm')} Reset Baseline</button>
          </div>
        </div>

        <div class="demo-slider-box">
          <div class="demo-section-label" style="margin-bottom:4px;">Adjust Any Site Footfall (Simulated)</div>
          <select id="demo-site-select" style="width:100%;padding:7px 9px;border-radius:8px;border:1px solid var(--border-strong);font-size:13px;font-weight:600;" onchange="App.setDemoFocus(this.value)">
            ${s.sites
              .map(
                (site) => `<option value="${esc(site.id)}" ${site.id === focusSite.id ? 'selected' : ''}>${esc(site.name)} (${site.cityName})</option>`
              )
              .join('')}
          </select>
          <div style="display:flex;justify-content:space-between;align-items:center;margin-top:10px;font-size:12.5px;" class="tabular">
            <strong id="demo-slider-val">${focusSite.currentVisitors.toLocaleString()} / ${focusSite.capacity.toLocaleString()}</strong>
            <span id="demo-slider-badge">${crowdBadge(focusMeta)}</span>
          </div>
          <input type="range" id="demo-range-input" class="demo-slider" min="0" max="${maxSlider}" step="10" value="${focusSite.currentVisitors}"
            oninput="App.onDemoSliderInput('${esc(focusSite.id)}', this.value)" />
          <div style="display:flex;justify-content:space-between;font-size:10.5px;color:var(--text-soft);">
            <span>0%</span><span>50% Watch</span><span>80% Alert</span><span>115%</span>
          </div>
          <button type="button" class="btn btn-secondary btn-sm btn-block" style="margin-top:8px;" onclick="App.toggleSiteOpen('${esc(focusSite.id)}')">
            ${focusSite.open ? `${I.lock('icon-sm')} Mark Site Closed (test exclusion)` : `${I.check('icon-sm')} Reopen Site`}
          </button>
        </div>

        <div>
          <div class="demo-section-label">3-Minute Demo Script (Steps 1–5)</div>
          <div class="demo-steps">
            ${scriptSteps
              .map(
                (st) => `
              <button type="button" class="demo-step-btn ${s.demoStep > st.n ? 'done' : ''}" onclick="${st.fn}">
                <span class="step-num">${s.demoStep > st.n ? '✓' : st.n}</span>
                <span>${esc(st.text)}</span>
              </button>`
              )
              .join('')}
          </div>
        </div>
      </div>
    `;
  }

  /* ---------- QR SCANNER MODAL ---------- */
  function openQrScanner(siteId = 'jaigarh-fort') {
    const site = store.getSite(siteId) || store.getSite('jaigarh-fort');
    const modal = document.getElementById('qr-modal');
    const url = window.location.href.split('#')[0] + '#/site/' + site.id;
    modal.innerHTML = `
      <div class="modal-card">
        <div class="modal-head">
          <strong id="qr-modal-title" style="display:inline-flex;align-items:center;gap:6px;">${I.qrCode('icon')} QR Guide Flow — ${esc(site.shortName)}</strong>
          <button type="button" class="btn btn-ghost btn-sm" style="padding:5px;" onclick="App.closeQrScanner()" aria-label="Close modal">${I.x('icon')}</button>
        </div>
        <div class="modal-body">
          <p style="margin:0;font-size:13px;color:var(--text-muted);">
            Scan this code on your phone (when hosted) or click below to simulate scanning at the entrance plaque.
          </p>
          <div class="scan-viewport">
            <div class="scan-line"></div>
            <div style="background:#fff;padding:12px;border-radius:14px;">
              ${window.QR.renderQRSvg(url, { size: 176 })}
            </div>
            <span style="color:#86EFAC;font-size:11.5px;font-weight:700;margin-top:10px;letter-spacing:.05em;">READY · #/site/${esc(site.id)}</span>
          </div>
          <div style="display:flex;gap:8px;justify-content:center;flex-wrap:wrap;">
            <button type="button" class="btn btn-primary" onclick="App.completeQrScan('${esc(site.id)}')">
              ${I.checkCircle('icon-sm')} Open ${esc(site.shortName)} Guide
            </button>
            <button type="button" class="btn btn-secondary" onclick="App.closeQrScanner()">Close</button>
          </div>
        </div>
      </div>
    `;
    modal.classList.add('open');
  }

  function closeQrScanner() {
    const modal = document.getElementById('qr-modal');
    modal.classList.remove('open');
  }

  /* ---------- MAIN RENDER ---------- */
  function renderMain() {
    const root = document.getElementById('app-root');
    if (activeRoute.view === 'home') root.innerHTML = renderHome();
    else if (activeRoute.view === 'explore') root.innerHTML = renderExplore();
    else if (activeRoute.view === 'site') root.innerHTML = renderSiteDetail(activeRoute.param);
    else if (activeRoute.view === 'alternatives') root.innerHTML = renderAlternatives(activeRoute.param);
    else if (activeRoute.view === 'dashboard') root.innerHTML = renderDashboard();

    // Hydrate maps after DOM injection
    if (activeRoute.view === 'explore') {
      const s = store.getState();
      const city = s.cities.find((c) => c.id === s.prefs.city) || s.cities[0];
      const sites = store.getSitesByCity(city.id);
      if (s.exploreView !== 'list') {
        window.HeritageMap.renderMap('explore-map-container', sites, {
          getCrowdMeta,
          cityKey: 'explore-' + city.id,
          cityLabel: city.name,
          onSelectSite: (id) => navigate('site/' + id)
        });
      }
    } else if (activeRoute.view === 'alternatives') {
      const s = store.getState();
      const sourceId = activeRoute.param || s.selectedSourceSiteId || 'amber-fort';
      const source = store.getSite(sourceId) || store.getSite('amber-fort');
      const citySites = store.getSitesByCity(source.city);
      const top = store.getRecommendations(source.id)[0];
      window.HeritageMap.renderMap('alt-map-container', citySites, {
        getCrowdMeta,
        cityKey: 'alt-' + source.city + '-' + (top ? top.site.id : 'none'),
        cityLabel: source.cityName,
        highlightRoute: top ? { fromId: source.id, toId: top.site.id } : null,
        onSelectSite: (id) => navigate('site/' + id)
      });
    } else {
      window.HeritageMap.destroyLeaflet();
    }

    // Make dashboard comparison rows clickable
    root.querySelectorAll('.cmp-row[data-site-id]').forEach((row) => {
      row.addEventListener('click', () => navigate('site/' + row.getAttribute('data-site-id')));
    });
  }

  function renderAll() {
    renderTopbar();
    renderMain();
    renderDemoDrawer();
  }

  /* ---------- PUBLIC ACTIONS ---------- */
  window.App = {
    navigate,
    switchMode(mode) {
      store.setMode(mode);
      if (mode === 'authority') navigate('dashboard');
      else if (activeRoute.view === 'dashboard') navigate('explore');
      else renderAll();
    },
    setPrefCity(cityId) {
      store.setPrefs({ city: cityId });
      const first = store.getSitesByCity(cityId)[0];
      if (first) store.setSelectedSourceSite(first.id);
    },
    pickCityAndExplore(cityId) {
      store.setPrefs({ city: cityId });
      navigate('explore');
    },
    toggleInterest(id) {
      store.toggleInterest(id);
    },
    setPrefTime(t) {
      store.setPrefs({ timeAvailable: t });
    },
    setExploreView(v) {
      store.setExploreView(v);
    },
    setCrowdFilter(f) {
      store.setCrowdFilter(f);
    },
    setDashCity(cityId) {
      dashCityFilter = cityId;
      renderMain();
    },
    openAlternatives(siteId) {
      store.setSelectedSourceSite(siteId);
      navigate('alternatives/' + siteId);
    },
    selectAltSource(siteId) {
      store.setSelectedSourceSite(siteId);
      navigate('alternatives/' + siteId);
    },
    setSiteLang(siteId, lang) {
      stopAudio();
      const s = store.getState();
      s.siteLang[siteId] = lang;
      renderMain();
    },
    toggleAudio(siteId) {
      toggleAudio(store.getSite(siteId));
    },
    openDemoDrawer(focusSiteId) {
      if (focusSiteId) store.setDemoFocusSite(focusSiteId);
      store.setDemoPanelOpen(true);
    },
    closeDemoDrawer() {
      store.setDemoPanelOpen(false);
    },
    setDemoFocus(siteId) {
      store.setDemoFocusSite(siteId);
    },
    onDemoSliderInput(siteId, val) {
      const site = store.getSite(siteId);
      if (!site) return;
      // Avoid rebuilding the range input mid-drag while still updating all views live
      const prevOpen = store.getState().demoPanelOpen;
      store.setSiteVisitors(siteId, Number(val), { autoOpen: true, silent: true });
      const meta = getCrowdMeta(site);
      const valEl = document.getElementById('demo-slider-val');
      const badgeEl = document.getElementById('demo-slider-badge');
      if (valEl) valEl.textContent = `${site.currentVisitors.toLocaleString()} / ${site.capacity.toLocaleString()}`;
      if (badgeEl) badgeEl.innerHTML = crowdBadge(meta);
      renderTopbar();
      renderMain();
      void prevOpen;
    },
    setSiteVisitorsPct(siteId, pct) {
      const site = store.getSite(siteId);
      if (!site) return;
      store.setSiteVisitors(siteId, Math.round(site.capacity * pct), { autoOpen: true });
      showToast(store.getState().lastEvent);
    },
    triggerRush(siteId) {
      store.triggerRush(siteId, 0.94);
      showToast(store.getState().lastEvent);
    },
    toggleSiteOpen(siteId) {
      store.toggleSiteOpen(siteId);
      showToast(store.getState().lastEvent);
    },
    acceptRedirection(fromId, toId) {
      store.acceptRedirection(fromId, toId);
      showToast(store.getState().lastEvent);
    },
    redirectAndOpen(fromId, toId) {
      store.acceptRedirection(fromId, toId);
      showToast(store.getState().lastEvent);
      navigate('site/' + toId);
    },
    resetDemo() {
      store.resetAll();
      showToast(store.getState().lastEvent);
    },
    openQrScanner,
    closeQrScanner,
    completeQrScan(siteId) {
      closeQrScanner();
      if (siteId === 'jaigarh-fort') store.setDemoStep(5);
      navigate('site/' + siteId);
      showToast({ type: 'low', message: `QR scanned — opened guide for ${store.getSite(siteId).name}.` });
    },
    startGuidedDemo() {
      store.resetAll();
      store.setDemoStep(2);
      store.setDemoPanelOpen(true);
      navigate('explore');
      showToast({ type: 'info', message: 'Step 1 loaded: Jaipur · Forts · Half day. Click Step 2 in Demo Control to trigger rush.' });
    },
    demoRunStep(n) {
      if (n === 1) {
        store.setPrefs({ city: 'jaipur', selectedInterests: ['forts'], timeAvailable: 'half-day' });
        store.setDemoStep(2);
        navigate('explore');
      } else if (n === 2) {
        store.triggerRush('amber-fort', 0.94);
        store.setDemoStep(3);
        showToast(store.getState().lastEvent);
        navigate('explore');
      } else if (n === 3) {
        if (getCrowdMeta(store.getSite('amber-fort')).level !== 'high') {
          store.triggerRush('amber-fort', 0.94);
        }
        store.setDemoStep(4);
        navigate('alternatives/amber-fort');
      } else if (n === 4) {
        store.setDemoStep(5);
        openQrScanner('jaigarh-fort');
      } else if (n === 5) {
        store.setDemoStep(6);
        store.setDemoPanelOpen(false);
        navigate('dashboard');
      }
    },
    exportCsv() {
      const s = store.getState();
      const rows = [
        ['Site', 'City', 'Open', 'Simulated Visitors', 'Illustrative Capacity', 'Occupancy %', 'Crowd Level', 'Dashboard Action']
      ];
      s.sites.forEach((site) => {
        const meta = getCrowdMeta(site);
        rows.push([
          `"${site.name}"`,
          site.cityName,
          site.open ? 'Open' : 'Closed',
          site.currentVisitors,
          site.capacity,
          meta.pct,
          meta.label,
          `"${meta.action}"`
        ]);
      });
      const csv = rows.map((r) => r.join(',')).join('\n');
      const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'rajasthan-heritage-360-simulated-footfall.csv';
      a.click();
      URL.revokeObjectURL(url);
      showToast({ type: 'info', message: 'Exported simulated snapshot CSV.' });
    }
  };

  async function init() {
    let data = window.SITE_DATA_FALLBACK;
    try {
      const res = await fetch('data/sites.json');
      if (res.ok) data = await res.json();
    } catch (e) {
      // Running directly from file:// — seamlessly use fallback mirror
    }
    store = createStore(data);
    store.subscribe(() => {
      // Skip full DOM rebuild if dragging slider (handled inside onDemoSliderInput)
      const active = document.activeElement;
      if (active && active.id === 'demo-range-input') return;
      renderAll();
    });

    // Demo FAB toggle
    document.getElementById('demo-fab').addEventListener('click', () => {
      store.setDemoPanelOpen(!store.getState().demoPanelOpen);
    });

    // Backdrop click closes QR modal
    document.getElementById('qr-modal').addEventListener('click', (e) => {
      if (e.target.id === 'qr-modal') closeQrScanner();
    });

    // Hash routing
    window.addEventListener('hashchange', () => {
      stopAudio();
      activeRoute = parseHash();
      syncModeWithRoute();
      renderAll();
    });

    // Initial render
    activeRoute = parseHash();
    syncModeWithRoute();
    renderAll();

    // If Leaflet script finished loading late, redraw map once
    window.addEventListener('load', () => {
      if (activeRoute.view === 'explore' || activeRoute.view === 'alternatives') {
        renderMain();
      }
    });
  }

  init();
})();
