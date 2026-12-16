# fashn — daily fit mockup

A bare-bones, clickable prototype of the app: one outfit recommendation a day, styled as a paper scrapbook, with nearby thrift finds and a home-screen widget preview.

No build step. Open `index.html` in a browser, or serve the folder:

```bash
python3 -m http.server 8000
```

Then visit http://localhost:8000. On a desktop it shows inside a phone frame; on a phone it goes full screen.

## Screens

| Tab | What it is |
|---|---|
| **my style** | Style quiz: vibe chips, sizes, budget, thrift radius. Shown first the first time the page opens. |
| **today** | Today's fit as a flat-lay collage with numbered stickers. Tap a sticker or a line in the list to jump to thrift finds. ✕ = skip, ♥ = save, "show another" = next pick. |
| **thrift** | A sketch map of nearby stores plus a card for each item with listings, filtered by your radius and budget. |
| **widget** | Home-screen preview with a small (2×2) and a medium (4×2) widget. |

## Where to edit

- `data.js`: all content. Add fits (drop an image in `assets/` and copy an entry), vibes, and stores. Each item's `pin` is where its sticker sits on the image (x/y %), and `zoom` controls its thumbnail crop on the thrift screen.
- `styles.css`: the colors and fonts are CSS variables at the top (`--paper`, `--accent`, `--font-hand`, …).
- `app.js`: the logic. `todaysFit()` handles the daily rotation, and `scoreFit()` is the placeholder "learns your style" scoring.

## What's fake

- Thrift stores, distances and prices are made-up sample data.
- The map is a CSS sketch. Swap in Mapbox, Google Maps or MapKit JS.
- Style learning just adds or subtracts points per tag on like/skip, saved in `localStorage`. To reset it, clear site data.
- The widget is an HTML preview. A real one needs native code (WidgetKit on iOS, App Widgets on Android).
