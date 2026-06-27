# Hydro-Scout — HTML Prototype

A lightweight, front-end-only prototype of **Hydro-Scout**, a real-time fire-hydrant
mapping and monitoring app for fire responders in **Diliman, Quezon City**.

This is a static recreation of the production Next.js + Firebase + Mapbox app. It uses
**Leaflet + OpenStreetMap** for the map and local sample data — no build step, no
backend, no API keys required.

## Features

- Interactive map of the Diliman AOR with status-colored hydrant pins
- Status filter pills: **Operational** (green), **Low Pressure** (orange), **Out of Service** (gray)
- Live status-count panel
- Clickable hydrant pins → details panel (pressure, key wrench, outlets, inspector, etc.)
- Reports panel with pending / resolved / denied states
- Operations dashboard (totals, status distribution, recent activity)
- Account center modal
- Location search (live geocoding via Nominatim) + "go to my location" (GPS)
- "Pin new hydrant" mode — click the map to drop a pin
- Light / dark UI theme and a switchable base map

## Run it

No build step. Just open `index.html` in a browser, or serve the folder:

```bash
# Python 3
python -m http.server 8080
# then visit http://localhost:8080
```

> Tip: search, geocoding, and GPS work best over `http://localhost` or HTTPS.

## Files

```
hydro-scout-prototype/
├── index.html   # Layout + overlay markup
├── styles.css   # All styling (brand red #e0353b / yellow #fed42e)
├── data.js      # Sample hydrants, reports, status metadata
├── app.js       # Map, panels, filters, interactions
└── README.md
```

## Notes

This prototype mirrors the data shapes in the real app
(`app/src/data/hydrants.ts`, `app/src/data/reports.ts`) so it can serve as a
clickable reference for stakeholders without running the full stack.
