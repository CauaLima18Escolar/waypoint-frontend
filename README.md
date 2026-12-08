# Waypoint

Waypoint is a responsive travel discovery app built with Angular. It pairs curated destination ideas with live Open-Meteo forecasts and a trip-type-aware weather suitability checker.

## Run locally

Use a Node.js version supported by the installed Angular CLI (22.22.3+, 24.15.0+, or 26+), then run:

```bash
npm install
npm start
```

Open `http://localhost:4200`. Weather and city search use the free Open-Meteo forecast and geocoding APIs and need an internet connection; no API key is required.

## Routes

- `/` — home, destination search, and featured places
- `/destinos` — curated destination gallery with current weather
- `/destino/:slug` — destination details, seven-day forecast, and travel checker; also resolves cities outside the curated list
- `/sobre` — Waypoint mission and an explanation of the scoring rules

## Project layout

- `src/app/pages/` — route-level pages
- `src/app/components/` — shared UI, grouped as `layout`, `cards`, `weather`, and `search-bar`
- `src/app/services/` — HTTP clients for weather, geocoding, Open-Meteo, and Wikipedia
- `src/app/models/` — API response types and shared domain types
- `src/app/data/` — curated destination catalog
- `src/app/lib/` — trip suitability scoring
- `src/styles.css` — Tailwind CSS v4 import, fonts, theme tokens, and responsive design system

## Weather verdicts

Trip scores weigh temperature, rain probability, wind, and cloud cover differently for beach, road trip, camping, hiking, city tour, and outdoor sports. Scores of 70+ are good when rain probability is below 70%; 45–69 means caution. Scores below 45, thunderstorms, wind at or above 60 km/h, or rain probability at or above 70% are not recommended.

## Checks

```bash
npm run build
npm test -- --watch=false
```
