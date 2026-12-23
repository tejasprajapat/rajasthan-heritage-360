# Rajasthan Heritage 360° — Interactive Prototype

Clickable, zero-build web prototype submitted alongside the **Preliminary Design Report (23 December 2026)**.

Links tourist heritage discovery with simulated footfall intelligence across **Jaipur, Jodhpur, and Bikaner** (9 sites, with full verified guides for **Amber Fort**, **Jaigarh Fort**, and **Mehrangarh Fort**).

> **Simulated data notice:** All visitor counts, hourly trends, comfortable capacities, and local guide/artisan listings are **simulated / illustrative** and clearly labelled on screen. History, timings, and ticket references are compiled from official sources (`obms-tourist.rajasthan.gov.in`, `jaigarh.co`, `mehrangarh.org`, and `tourism.rajasthan.gov.in`).

## Quick Start

### Option A — Local HTTP server (recommended)
```powershell
python -m http.server 8000
```
Open **http://localhost:8000** in your browser (or open your laptop's LAN IP on a phone during rehearsal).

### Option B — Open directly
Double-click `index.html`. An embedded fallback (`data/sites-data.js`) mirrors `data/sites.json` so the prototype works even without a server or internet connection.

### Option C — Instant Shareable Link & QR Target
Drag and drop this folder onto **Netlify Drop** or deploy with **Vercel** (zero build command, output directory `.`).

## 3-Minute Live Demo Script

1. Open **Home** and click **Run 3-Minute Demo** (loads **Jaipur · Forts · Half day**).
2. In the **Presenter Demo Control** drawer, click **Step 2: Trigger rush at Amber Fort** (turns **Red / High**, >80%).
3. Click **Step 3: View Jaigarh Fort recommendation** — inspect the exact formula breakdown (`0.4 × free capacity + 0.3 × interest match + 0.2 × closeness + 0.1 × time fit`) and plain-word explanation.
4. Click **Step 4: Scan QR → Open Jaigarh guide** — test the **English / हिन्दी** toggle and **Audio Guide** player, plus **Example** local guides.
5. Click **Step 5: Review Authority Dashboard** — show the active Amber Fort alert, hourly trend chart (50% Watch / 80% Alert thresholds), site comparison bars, and **CSV Export**.

## Key Requirements Covered

| ID | Feature | Implementation |
| --- | --- | --- |
| F1 | Explore | City filter, crowd filter, List/Map/Split view with color + text badges. Leaflet + OSM online with automatic offline SVG coordinate plot fallback. |
| F2 | Site page | Local photography, history, timings, ticket details, best time to visit, occupancy gauge, official source links. |
| F3 | Recommendations | Ranks up to 3 open, non-crowded (≤80%) same-city alternatives using the exact weighted formula + plain-word reason. |
| F4 | Dashboard | Live KPI totals, active alerts & watchlist, hourly trend chart, comparison bars, sortable table, live event log, CSV export. |
| F5 | Demo control | Floating presenter drawer with rush presets, footfall slider for any site, close/reopen toggle, and 5-step guided script. |
| F6 | QR guide | Zero-dependency ISO QR code SVG generator + interactive scan modal routing directly to `#/site/<id>`. |
| F7 | Local experiences | Sample guides & artisans clearly marked **Example listings**. |
| F8 | Audio & Hindi | Complete **English / हिन्दी** toggle and browser Web Speech API audio narration on **Jaigarh Fort**. |
