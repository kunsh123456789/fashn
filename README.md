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
| **Today** | Opens first. Just the fit, full screen on its own tint. Tap any piece to slide up its details: close-up, price, nearby secondhand listings, directions. ✕ = show another, ♥ = save, "Shop this fit" = thrift screen. |
| **Thrift** | A placeholder map of nearby stores plus a card for each item with listings, filtered by your radius and budget. |
| **Widget** | Home-screen preview with a small (2×2) and a medium (4×2) widget. |
| **Style** | Optional style quiz: vibes, sizes, budget, thrift radius. Saving re-ranks the fits. |

## Where to edit

- `data.js`: all content. Add fits (drop an image in `assets/` and copy an entry), vibes, and stores. Each fit's `tint` is the background color behind it. Each item's `pin` is where its hotspot sits on the image (x/y %), and `zoom` controls how tightly its thumbnail is cropped.
- `styles.css`: the colors, radii and fonts are CSS variables at the top (`--bg`, `--ink`, `--accent`, `--font`, …).
- `app.js`: the logic. `todaysFit()` handles the daily rotation, and `scoreFit()` is the placeholder "learns your style" scoring.

## What's fake

- Thrift stores, distances and prices are made-up sample data.
- The map is a CSS placeholder. Swap in Mapbox, Google Maps or MapKit JS.
- Style learning just adds or subtracts points per tag on like/skip, saved in `localStorage`. To reset it, clear site data.
- The widget is an HTML preview. A real one needs native code (WidgetKit on iOS, App Widgets on Android).
