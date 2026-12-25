# AeroSky — Weather & Air Quality

A responsive React + Vite weather dashboard displaying real-time weather conditions, interactive 24-hour and 7-day forecasts, smart weather/health alerts, US AQI air quality metrics, live Windy weather maps, and live saved-city previews powered by [Open-Meteo](https://open-meteo.com/).

## Features

- **Real-time Weather**: Temperature, feels-like, condition icon (day/night aware), humidity, wind speed & compass direction, visibility, pressure, precipitation probability, and sunrise/sunset times.
- **Smart Alerts Banner**: Automatic advisories for poor air quality, high/very high UV, active thunderstorms, likely rain in the next 3 hours, extreme heat/cold, and strong winds.
- **Air Quality & Health**: US AQI status ring and 6-level scale bar, PM2.5, PM10, O₃, NO₂, UV index with severity label, 12-hour AQI trend sparkline, and expanded health guidance.
- **Interactive 7-Day & 24-Hour Forecasts**:
  - Click any day in the 7-day forecast to view its summary strip (sunrise/sunset, max wind, max UV, rain chance) and inspect its hourly forecast.
  - Toggle between **Cards** and an interactive **Chart** (temperature trend line, area fill, precipitation probability bars, and hover tooltips).
- **Global Search, Keyboard Nav & GPS**: Debounced autocomplete city search with `ArrowUp`/`ArrowDown`/`Enter`/`Escape` keyboard support, quick dropdown for all 25 Cambodia provinces, and GPS geolocation with reverse-geocoded city names.
- **Live Saved Cities**: Batched live weather & AQI badge previews for every saved city, plus reorder (`↑`/`↓`), `Pin` to top, and `Remove` controls.
- **Interactive Maps**: Embedded Windy map with layer switching (`Wind`, `Rain`, `Temperature`, `Clouds`).
- **Performance & Preferences**: 5-minute in-memory API response cache (bypassed on manual refresh) and persistent `°C`/`°F`, `km/h`/`mph`, and saved-city preferences in `localStorage`.

## Tech Stack

- React 19 & Vite 8
- Tailwind CSS v4
- Open-Meteo Forecast, Geocoding & Air Quality APIs
- BigDataCloud Client-Side Reverse Geocoding API
- Windy Embed Maps

## Scripts

```bash
npm install
npm run dev      # Start development server
npm run lint     # Run ESLint
npm run build    # Build production bundle to dist/
npm run preview  # Preview production build
```
