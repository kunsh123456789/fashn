# fashn — daily fit mockup

A bare-bones, clickable prototype of the app: one outfit recommendation a day, with nearby thrift finds and a home-screen widget preview. Clean, modern look: Inter type, soft tinted cards, floating tab bar.

No build step. Open `index.html` in a browser, or serve the folder:

```bash
python3 -m http.server 8000
```

Then visit http://localhost:8000. On a desktop it shows inside a phone frame; on a phone it goes full screen.

## Screens

| Tab | What it is |
|---|---|
| **Style** | Style quiz: vibe chips, sizes, budget, thrift radius. Shown first the first time the page opens. |
| **Today** | Today's fit on a tinted card with tappable hotspots (tap one for its name and price, tap the label to find it). ✕ = skip, ♥ = save, "Shop this fit" = thrift screen, plus a scrollable row of the pieces. |
| **Thrift** | A placeholder map of nearby stores plus a card for each item with listings, filtered by your radius and budget. |
| **Widget** | Home-screen preview with a small (2×2) and a medium (4×2) widget. |

## Where to edit

- `data.js`: all content. Add fits (drop an image in `assets/` and copy an entry), vibes, and stores. Each fit's `tint` is its card color. Each item's `pin` is where its hotspot sits on the image (x/y %), and `zoom` controls how tightly its thumbnail is cropped.
- `styles.css`: the colors, radii and fonts are CSS variables at the top (`--bg`, `--ink`, `--accent`, `--font`, …).
- `app.js`: the logic. `todaysFit()` handles the daily rotation, and `scoreFit()` is the placeholder "learns your style" scoring.

## What's fake

- Thrift stores, distances and prices are made-up sample data.
- The map is a CSS placeholder. Swap in Mapbox, Google Maps or MapKit JS.
- Style learning just adds or subtracts points per tag on like/skip, saved in `localStorage`. To reset it, clear site data.
- The widget is an HTML preview. A real one needs native code (WidgetKit on iOS, App Widgets on Android).
