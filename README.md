# OpenSpaces — Apple-Inspired Redesign

This version completely redesigns OpenSpaces as a minimal, scroll-based geospatial product.

## Design direction

- Large black product-style hero with strong OpenSpaces branding
- Tight, visible version of the custom OpenSpaces logo
- One primary **Open Space** map instead of several competing map modes
- Clearer county colors with a high-contrast open-space legend
- Selected counties use a light outline without obscuring their map color
- Full-height control rail aligned with the map
- Smooth reveal animations as each section enters the viewport
- Large, focused storytelling sections for statewide change, county change, and 2035 policy scenarios
- Assistant integrated into the map control rail

## Map behavior

- Esri satellite imagery remains the basemap
- County color represents open-space share for the selected year
- County boundaries remain visible but secondary
- The selected county keeps its original color and receives only a soft white outline
- Users can search counties, scrub from 1984–2024, play the time-lapse, zoom, and toggle labels/colors

## Run locally

```bash
npm install
npm run dev
```

Open the local address Vite prints, usually `http://localhost:3000`.

## Build

```bash
npm run build
npm run preview
```

## Data note

Statewide and forecast values are paper-aligned. The county data interface is structured so final annual Google Earth Engine county exports can replace the current county table.
