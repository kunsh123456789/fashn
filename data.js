/* =========================================================
   SAMPLE DATA — everything here is placeholder.
   Swap these for your real backend / API later.
   ========================================================= */

// Style "vibes" shown as chips in the style quiz.
const VIBES = [
  "baggy denim", "y2k", "skater", "grunge", "vintage sport",
  "preppy", "minimal", "gorpcore", "techwear", "streetwear",
];

// Made-up thrift stores. In the real app this would come from a
// places / listings API filtered by the user's location + radius.
// `map` = rough x/y % position on the sketch map.
const STORES = {
  spin:  { name: "Second Spin Thrift", miles: 0.8, map: { x: 30, y: 35 } },
  rag:   { name: "The Rag Bin",        miles: 1.6, map: { x: 70, y: 25 } },
  hngr:  { name: "Hanger 42",          miles: 2.9, map: { x: 62, y: 72 } },
  soul:  { name: "Old Soul Vintage",   miles: 4.3, map: { x: 18, y: 78 } },
};

// Each fit = one flat-lay image (white background) + the items in it.
//   pin:  where to drop the numbered sticker on the image (x/y in %)
//   zoom: how far to zoom in when cropping a thumbnail of the item
//   finds: secondhand listings for something similar nearby
const FITS = [
  {
    id: "fit-1",
    image: "assets/fit-1.webp",
    tint: "#ede6de",          // card background colour behind this fit
    vibe: "baggy denim",
    tags: ["baggy denim", "y2k", "vintage sport"],
    items: [
      { name: "striped knit crewneck", pin: { x: 37, y: 29 }, zoom: 1.9,
        finds: [ { store: "spin", price: 12 }, { store: "soul", price: 18 } ] },
      { name: "brown wash baggy jeans", pin: { x: 37, y: 66 }, zoom: 1.15,
        finds: [ { store: "rag", price: 20 }, { store: "hngr", price: 15 } ] },
      { name: "logo waistband boxers", pin: { x: 40, y: 43 }, zoom: 5,
        finds: [ { store: "hngr", price: 4 } ] },
      { name: "over-ear headphones", pin: { x: 75, y: 47 }, zoom: 3,
        finds: [ { store: "soul", price: 25 } ] },
      { name: "wired earbuds", pin: { x: 77, y: 18 }, zoom: 3,
        finds: [ { store: "spin", price: 5 } ] },
      { name: "flip-screen digicam", pin: { x: 77, y: 68 }, zoom: 3.2,
        finds: [ { store: "rag", price: 30 }, { store: "soul", price: 38 } ] },
    ],
  },
  {
    id: "fit-2",
    image: "assets/fit-2.webp",
    tint: "#e2e7ed",
    vibe: "skater",
    tags: ["skater", "y2k", "baggy denim", "grunge"],
    items: [
      { name: "navy raglan long sleeve", pin: { x: 50, y: 25 }, zoom: 2,
        finds: [ { store: "spin", price: 8 }, { store: "hngr", price: 10 } ] },
      { name: "faded wide-leg jeans", pin: { x: 50, y: 68 }, zoom: 1.1,
        finds: [ { store: "rag", price: 22 }, { store: "soul", price: 28 } ] },
      { name: "black backpack", pin: { x: 16, y: 26 }, zoom: 3,
        finds: [ { store: "hngr", price: 14 } ] },
      { name: "cross spinner ring", pin: { x: 86, y: 43 }, zoom: 5,
        finds: [ { store: "soul", price: 9 } ] },
      { name: "white low-top canvas", pin: { x: 89, y: 90 }, zoom: 4,
        finds: [ { store: "spin", price: 15 }, { store: "rag", price: 12 } ] },
    ],
  },
  // add more fits here — just drop an image in /assets and copy the shape above
];
