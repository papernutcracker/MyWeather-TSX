# My Weather

Single-page weather app built with React, TypeScript, Vite, React Router and TanStack Query.

## Getting started

1. Install dependencies with `npm install`.
2. Copy `.env.example` to `.env` and set your OpenWeatherMap API key:

   ```env
   VITE_OWM_API_KEY=your_openweathermap_api_key
   VITE_OWM_BASE_URL=https://api.openweathermap.org/data/2.5
   ```

3. Start the development server with `npm run dev`.

The app requests location permission on first visit. If location access is unavailable or declined, it loads Kyiv. Search results are reflected in the `?city=` URL parameter.

## Available commands

- `npm run dev` — start the Vite development server.
- `npm run build` — type-check and create a production build.
- `npm run lint` — run Oxlint.
- `npm run preview` — preview the production build.
