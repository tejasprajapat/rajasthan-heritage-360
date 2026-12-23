/**
 * Single shared reactive store for Rajasthan Heritage 360°.
 * Holds tourist preferences, live simulated footfall, alerts, hourly trends,
 * recommendation scoring engine, and presenter demo actions.
 */
(function (global) {
  const DEFAULT_HOUR_LABELS = [
    '9 AM', '10 AM', '11 AM', '12 PM', '1 PM', '2 PM', '3 PM', '4 PM', '5 PM'
  ];

  // Haversine distance in km
  function distanceKm(a, b) {
    const R = 6371;
    const dLat = ((b.lat - a.lat) * Math.PI) / 180;
    const dLng = ((b.lng - a.lng) * Math.PI) / 180;
    const s1 = Math.sin(dLat / 2);
    const s2 = Math.sin(dLng / 2);
    const q =
      s1 * s1 +
      Math.cos((a.lat * Math.PI) / 180) *
        Math.cos((b.lat * Math.PI) / 180) *
        s2 * s2;
    return 2 * R * Math.atan2(Math.sqrt(q), Math.sqrt(1 - q));
  }

  // Exact report thresholds:
  // Low (green): < 50% -> None
  // Moderate (yellow): 50% to 80% -> Watch
  // High (red): > 80% -> Raise an alert and suggest redirection
  function getCrowdMeta(site) {
    if (!site.open) {
      return {
        level: 'closed',
        label: 'Closed',
        labelHi: 'बंद',
        ratio: 0,
        pct: 0,
        color: '#475569',
        bg: '#F1F5F9',
        border: '#CBD5E1',
        action: 'Temporarily closed — do not recommend',
        shortAction: 'Closed'
      };
    }
    const ratio = site.currentVisitors / site.capacity;
    const pct = Math.round(ratio * 100);
    if (ratio > 0.8) {
      return {
        level: 'high',
        label: 'High',
        labelHi: 'अधिक भीड़',
        ratio,
        pct,
        color: '#B91C1C',
        bg: '#FEF2F2',
        border: '#FECACA',
        action: 'Raise an alert and suggest redirection',
        shortAction: 'Alert & Redirect'
      };
    }
    if (ratio >= 0.5) {
      return {
        level: 'moderate',
        label: 'Moderate',
        labelHi: 'मध्यम भीड़',
        ratio,
        pct,
        color: '#B45309',
        bg: '#FFFBEB',
        border: '#FDE68A',
        action: 'Watch closely',
        shortAction: 'Watch'
      };
    }
    return {
      level: 'low',
      label: 'Low',
      labelHi: 'कम भीड़',
      ratio,
      pct,
      color: '#15803D',
      bg: '#ECFDF5',
      border: '#A7F3D0',
      action: 'None',
      shortAction: 'Comfortable'
    };
  }

  function createStore(initialData) {
    const listeners = new Set();

    const cloneSites = () =>
      initialData.sites.map((s) => ({
        ...s,
        hourlyBase: s.hourlyFootfall.slice(),
        hourlyFootfall: s.hourlyFootfall.slice(),
        baseVisitors: s.currentVisitors,
        baseOpen: s.open
      }));

    const state = {
      cities: initialData.cities,
      interests: initialData.interests,
      timeOptions: initialData.timeOptions,
      hourLabels: initialData.hourLabels || DEFAULT_HOUR_LABELS,
      sites: cloneSites(),
      // Shared user preferences (Demo Step 1: Jaipur, Forts, Half day)
      prefs: {
        city: 'jaipur',
        selectedInterests: ['forts'],
        timeAvailable: 'half-day' // 'short' (2h), 'half-day' (4h), 'full-day' (7h)
      },
      // Active UI state
      activeMode: 'tourist', // 'tourist' | 'authority'
      exploreView: 'split', // 'split' | 'list' | 'map'
      selectedCrowdFilter: 'all', // 'all' | 'low' | 'moderate' | 'high'
      selectedSourceSiteId: 'amber-fort', // for Alternatives screen
      demoPanelOpen: false,
      demoStep: 1, // 1..5 guided presenter script tracker
      demoFocusSiteId: 'amber-fort',
      siteLang: { 'jaigarh-fort': 'en' }, // F8 Hindi toggle for Jaigarh Fort
      lastEvent: null, // Toast / live feed event
      activityLog: [
        {
          id: 'init-1',
          time: '12:00 PM',
          type: 'info',
          message: 'Simulated baseline loaded across 9 Rajasthan heritage sites.'
        }
      ],
      redirectedCount: { 'jaigarh-fort': 0 }
    };

    const currentHourIndex = 3; // 12 PM highlighted as "Now (Simulated)"

    function emit() {
      listeners.forEach((fn) => fn(state));
    }

    function nowTimeStr() {
      return new Date().toLocaleTimeString('en-IN', {
        hour: 'numeric',
        minute: '2-digit'
      });
    }

    function logEvent(message, type = 'info') {
      const entry = {
        id: Date.now() + '-' + Math.random().toString(16).slice(2, 6),
        time: nowTimeStr(),
        type,
        message
      };
      state.activityLog = [entry, ...state.activityLog].slice(0, 12);
      state.lastEvent = entry;
    }

    function syncHourlyAtNow(site) {
      // Adjust the "Now" bar and gently cascade next hour projection
      const baseAtNow = site.hourlyBase[currentHourIndex] || 1;
      const ratio = site.open ? site.currentVisitors / site.capacity : 0;
      const newNow = Math.round(site.currentVisitors);
      site.hourlyFootfall[currentHourIndex] = newNow;
      if (currentHourIndex + 1 < site.hourlyFootfall.length) {
        const nextBase = site.hourlyBase[currentHourIndex + 1];
        const delta = newNow - baseAtNow;
        site.hourlyFootfall[currentHourIndex + 1] = Math.max(
          0,
          Math.min(Math.round(site.capacity * 1.15), Math.round(nextBase + delta * 0.55))
        );
      }
      if (currentHourIndex + 2 < site.hourlyFootfall.length) {
        const base2 = site.hourlyBase[currentHourIndex + 2];
        const delta = newNow - baseAtNow;
        site.hourlyFootfall[currentHourIndex + 2] = Math.max(
          0,
          Math.min(Math.round(site.capacity * 1.15), Math.round(base2 + delta * 0.25))
        );
      }
      // Keep ratio lint-happy
      return ratio;
    }

    function getSite(id) {
      return state.sites.find((s) => s.id === id) || null;
    }

    function getSitesByCity(cityId) {
      if (!cityId || cityId === 'all') return state.sites;
      return state.sites.filter((s) => s.city === cityId);
    }

    function getAlerts() {
      const alerts = [];
      state.sites.forEach((s) => {
        const meta = getCrowdMeta(s);
        if (meta.level === 'high') {
          const recs = getRecommendations(s.id);
          alerts.push({
            site: s,
            meta,
            severity: 'high',
            topAlternative: recs[0] || null
          });
        } else if (meta.level === 'moderate') {
          alerts.push({
            site: s,
            meta,
            severity: 'moderate',
            topAlternative: null
          });
        }
      });
      alerts.sort((a, b) => {
        if (a.severity !== b.severity) return a.severity === 'high' ? -1 : 1;
        return b.meta.ratio - a.meta.ratio;
      });
      return alerts;
    }

    /**
     * Exact formula from the Preliminary Design Report:
     * Score = 0.4 * free capacity + 0.3 * interest match + 0.2 * closeness + 0.1 * time fit
     * Only open, same-city sites that are NOT crowded (occupancy <= 80%) are eligible.
     */
    function getRecommendations(sourceSiteId, customPrefs) {
      const source = getSite(sourceSiteId);
      const prefs = customPrefs || state.prefs;
      if (!source) return [];

      const timeBudgetHours =
        prefs.timeAvailable === 'short' ? 2 : prefs.timeAvailable === 'half-day' ? 4 : 7;
      const desiredTags =
        prefs.selectedInterests && prefs.selectedInterests.length > 0
          ? prefs.selectedInterests
          : source.tags.slice(0, 2);

      const candidates = state.sites.filter((c) => {
        if (c.id === source.id) return false;
        if (c.city !== source.city) return false;
        if (!c.open) return false;
        const meta = getCrowdMeta(c);
        // Never recommend crowded (> 80%) or closed sites
        if (meta.level === 'high' || meta.level === 'closed') return false;
        return true;
      });

      const scored = candidates.map((c) => {
        const meta = getCrowdMeta(c);
        const freeCapacity = Math.max(0, Math.min(1, 1 - meta.ratio));

        // Interest match (0..1): blend user interests + similarity to source site category
        const matchUser =
          desiredTags.filter((t) => c.tags.includes(t)).length / desiredTags.length;
        const matchSource = c.category === source.category ? 1 : c.tags.some((t) => source.tags.includes(t)) ? 0.55 : 0.2;
        const interestMatch = Math.max(0, Math.min(1, 0.7 * matchUser + 0.3 * matchSource));

        // Closeness (0..1): 0 km -> 1.0, >= 12 km -> 0.0
        const km = distanceKm(source.coords, c.coords);
        const closeness = Math.max(0, Math.min(1, 1 - km / 12));

        // Time fit (0..1): fits comfortably inside tourist's time budget
        const dur = c.avgVisitHours;
        const timeFit =
          dur <= timeBudgetHours - 0.5
            ? 1.0
            : dur <= timeBudgetHours
            ? 0.85
            : Math.max(0.2, 1 - (dur - timeBudgetHours) / 4);

        const score =
          0.4 * freeCapacity +
          0.3 * interestMatch +
          0.2 * closeness +
          0.1 * timeFit;

        // Plain-word reason builder
        const reasons = [];
        if (km <= 1.6) reasons.push('Right nearby');
        else if (km <= 6.5) reasons.push('Nearby');
        else reasons.push(`${km.toFixed(1)} km away`);

        if (meta.level === 'low') reasons.push('much less crowded');
        else reasons.push('still below capacity');

        if (c.category === source.category) {
          reasons.push(`also a ${c.categoryLabel.toLowerCase()}`);
        } else if (desiredTags.some((t) => c.tags.includes(t))) {
          const hit = desiredTags.find((t) => c.tags.includes(t));
          const hitLabel =
            (state.interests.find((i) => i.id === hit) || {}).shortLabel || hit;
          reasons.push(`matches ${hitLabel.toLowerCase()}`);
        } else {
          reasons.push(c.categoryLabel.toLowerCase());
        }

        if (dur <= timeBudgetHours) {
          reasons.push(`fits ${dur} hr visit`);
        }

        const reasonText =
          reasons[0] + ', ' + reasons.slice(1).join(', ');

        return {
          site: c,
          meta,
          score,
          scorePct: Math.round(score * 100),
          distanceKm: km,
          driveMins: Math.max(5, Math.round(km * 3.8 + 4)),
          breakdown: {
            freeCapacity,
            interestMatch,
            closeness,
            timeFit
          },
          reasonText
        };
      });

      scored.sort((a, b) => b.score - a.score);
      return scored.slice(0, 3);
    }

    function getTotals(cityFilter = 'all') {
      const list = cityFilter === 'all' ? state.sites : getSitesByCity(cityFilter);
      const openSites = list.filter((s) => s.open);
      const totalVisitors = openSites.reduce((sum, s) => sum + s.currentVisitors, 0);
      const totalCapacity = openSites.reduce((sum, s) => sum + s.capacity, 0);
      const avgPct = totalCapacity > 0 ? Math.round((totalVisitors / totalCapacity) * 100) : 0;
      const highCount = list.filter((s) => getCrowdMeta(s).level === 'high').length;
      const modCount = list.filter((s) => getCrowdMeta(s).level === 'moderate').length;
      const lowCount = list.filter((s) => getCrowdMeta(s).level === 'low').length;
      const closedCount = list.filter((s) => !s.open).length;
      return {
        totalVisitors,
        totalCapacity,
        avgPct,
        highCount,
        modCount,
        lowCount,
        closedCount,
        siteCount: list.length
      };
    }

    function getCityHourlySeries(cityFilter = 'all') {
      const list = cityFilter === 'all' ? state.sites : getSitesByCity(cityFilter);
      const totalCap = list.filter((s) => s.open).reduce((a, b) => a + b.capacity, 0) || 1;
      return state.hourLabels.map((label, idx) => {
        const visitors = list.reduce(
          (sum, s) => sum + (s.open ? s.hourlyFootfall[idx] || 0 : 0),
          0
        );
        return {
          label,
          visitors,
          pct: Math.round((visitors / totalCap) * 100),
          isNow: idx === currentHourIndex
        };
      });
    }

    // Mutations
    return {
      getState: () => state,
      subscribe(fn) {
        listeners.add(fn);
        return () => listeners.delete(fn);
      },
      getSite,
      getSitesByCity,
      getCrowdMeta,
      getRecommendations,
      getAlerts,
      getTotals,
      getCityHourlySeries,
      distanceKm,
      currentHourIndex,

      setPrefs(patch) {
        state.prefs = { ...state.prefs, ...patch };
        emit();
      },
      toggleInterest(id) {
        const set = new Set(state.prefs.selectedInterests);
        if (set.has(id) && set.size > 1) set.delete(id);
        else set.add(id);
        state.prefs.selectedInterests = Array.from(set);
        emit();
      },
      setMode(mode) {
        state.activeMode = mode;
        emit();
      },
      setExploreView(v) {
        state.exploreView = v;
        emit();
      },
      setCrowdFilter(f) {
        state.selectedCrowdFilter = f;
        emit();
      },
      setSelectedSourceSite(id) {
        state.selectedSourceSiteId = id;
        emit();
      },
      setDemoPanelOpen(open) {
        state.demoPanelOpen = open;
        emit();
      },
      setDemoStep(step) {
        state.demoStep = step;
        emit();
      },
      setDemoFocusSite(id) {
        state.demoFocusSiteId = id;
        emit();
      },
      toggleSiteLang(id) {
        const cur = state.siteLang[id] || 'en';
        state.siteLang[id] = cur === 'en' ? 'hi' : 'en';
        emit();
      },
      setSiteVisitors(id, count, opts = {}) {
        const site = getSite(id);
        if (!site) return;
        const clamped = Math.max(0, Math.min(Math.round(site.capacity * 1.15), Math.round(count)));
        const prevLevel = getCrowdMeta(site).level;
        site.currentVisitors = clamped;
        if (!site.open && clamped > 0 && opts.autoOpen) site.open = true;
        syncHourlyAtNow(site);
        const nextMeta = getCrowdMeta(site);
        if (!opts.silent) {
          if (nextMeta.level === 'high' && prevLevel !== 'high') {
            logEvent(
              `HIGH CROWD ALERT: ${site.name} reached ${nextMeta.pct}% (${site.currentVisitors.toLocaleString()} / ${site.capacity.toLocaleString()}). Redirection suggested.`,
              'high'
            );
          } else if (nextMeta.level === 'moderate' && prevLevel !== 'moderate') {
            logEvent(`WATCH: ${site.name} moved to Moderate (${nextMeta.pct}%).`, 'moderate');
          } else if (nextMeta.level === 'low' && prevLevel === 'high') {
            logEvent(`CLEAR: ${site.name} eased to Low (${nextMeta.pct}%).`, 'low');
          }
        }
        emit();
      },
      triggerRush(id, targetPct = 0.94) {
        const site = getSite(id);
        if (!site) return;
        site.open = true;
        const target = Math.round(site.capacity * targetPct);
        site.currentVisitors = target;
        syncHourlyAtNow(site);
        state.selectedSourceSiteId = site.id;
        state.demoFocusSiteId = site.id;
        state.prefs.city = site.city;
        const meta = getCrowdMeta(site);
        const top = getRecommendations(site.id)[0];
        logEvent(
          `Rush simulated at ${site.name}: ${meta.pct}% capacity (High). ${
            top ? `Recommending ${top.site.name} (${top.meta.pct}%).` : 'No open alternatives available.'
          }`,
          'high'
        );
        emit();
      },
      toggleSiteOpen(id) {
        const site = getSite(id);
        if (!site) return;
        site.open = !site.open;
        if (!site.open) {
          site.currentVisitors = 0;
          site.hourlyFootfall[currentHourIndex] = 0;
          logEvent(`${site.name} marked CLOSED — excluded from all recommendations.`, 'info');
        } else {
          site.currentVisitors = site.baseVisitors;
          syncHourlyAtNow(site);
          logEvent(`${site.name} reopened at baseline (${getCrowdMeta(site).pct}%).`, 'low');
        }
        emit();
      },
      acceptRedirection(fromId, toId) {
        const fromSite = getSite(fromId);
        const toSite = getSite(toId);
        if (!fromSite || !toSite || !toSite.open) return;
        // Shift a small simulated batch of visitors to demonstrate live recheck loop
        const shift = Math.min(45, Math.max(15, Math.round(fromSite.capacity * 0.03)));
        fromSite.currentVisitors = Math.max(0, fromSite.currentVisitors - shift);
        toSite.currentVisitors = Math.min(
          Math.round(toSite.capacity * 1.1),
          toSite.currentVisitors + shift
        );
        syncHourlyAtNow(fromSite);
        syncHourlyAtNow(toSite);
        state.redirectedCount[toId] = (state.redirectedCount[toId] || 0) + 1;
        const toMeta = getCrowdMeta(toSite);
        logEvent(
          `Simulated redirection: +${shift} visitors shifted ${fromSite.name} → ${toSite.name} (now ${toMeta.pct}% ${toMeta.label}).`,
          toMeta.level === 'high' ? 'high' : 'low'
        );
        emit();
      },
      resetAll() {
        state.sites = cloneSites();
        state.prefs = {
          city: 'jaipur',
          selectedInterests: ['forts'],
          timeAvailable: 'half-day'
        };
        state.selectedSourceSiteId = 'amber-fort';
        state.demoFocusSiteId = 'amber-fort';
        state.demoStep = 1;
        state.redirectedCount = { 'jaigarh-fort': 0 };
        logEvent('All simulated footfall values reset to baseline.', 'info');
        emit();
      },
      clearLastEvent() {
        state.lastEvent = null;
        emit();
      }
    };
  }

  global.HeritageStore = { createStore, getCrowdMeta, distanceKm };
})(window);
