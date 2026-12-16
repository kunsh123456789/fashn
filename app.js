/* =========================================================
   fashn — bare-bones prototype logic
   No framework, no build step. Data lives in data.js.
   ========================================================= */

const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

/* ---------- saved state (localStorage) ---------- */

const DEFAULT_PREFS = {
  vibes: [],          // chosen in the style quiz
  sizeTop: "M",
  sizeWaist: "30",
  budget: 25,
  radius: 5,
  tagScores: {},      // learned from like / skip: { "y2k": 2, "preppy": -1 }
  onboarded: false,
};

function loadPrefs() {
  try { return JSON.parse(localStorage.getItem("fashn.prefs") || "{}"); } catch { return {}; }
}
let prefs = { ...DEFAULT_PREFS, ...loadPrefs() };
const savePrefs = () => {
  try { localStorage.setItem("fashn.prefs", JSON.stringify(prefs)); } catch { /* storage blocked: prefs last for this visit only */ }
};

/* ---------- daily rotation + "learning" ---------- */

// Whole days since 1970: changes once per day, used to rotate fits.
const dayNumber = () => Math.floor((Date.now() - new Date().getTimezoneOffset() * 60000) / 86400000);

// Score a fit against what we know about the user.
// TODO: replace with a real recommender (embeddings, weather, wardrobe, etc.)
function scoreFit(fit) {
  let s = 0;
  for (const tag of fit.tags) {
    if (prefs.vibes.includes(tag)) s += 3;
    s += prefs.tagScores[tag] || 0;
  }
  return s;
}

// Rank all fits for the user, then rotate through the ranking by day.
// `offset` lets "show another" step through without changing the date.
let offset = 0;
function todaysFit() {
  const ranked = [...FITS].sort((a, b) => scoreFit(b) - scoreFit(a));
  return ranked[(dayNumber() + offset) % ranked.length];
}

function learn(fit, delta) {
  for (const tag of fit.tags) prefs.tagScores[tag] = (prefs.tagScores[tag] || 0) + delta;
  savePrefs();
}

/* ---------- helpers ---------- */

const fmtDate = () =>
  new Date().toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" }).toLowerCase();

const cheapest = (item) => Math.min(...item.finds.map((f) => f.price));

// Builds a background style that crops one item out of the flat-lay.
function cropStyle(fit, item, size) {
  const z = item.zoom;
  const w = size * z;              // rendered image width
  const h = w * (2000 / 1125);     // rendered image height (all sample images are 1125x2000)
  const x = size / 2 - (item.pin.x / 100) * w;
  const y = size / 2 - (item.pin.y / 100) * h;
  return `background-image:url(${fit.image});background-size:${w}px ${h}px;background-position:${x}px ${y}px`;
}

/* ---------- navigation ---------- */

function go(view) {
  $$(".view").forEach((v) => v.classList.toggle("active", v.dataset.view === view));
  $$(".tabs button").forEach((b) => b.classList.toggle("active", b.dataset.go === view));
  $(".tabs").classList.toggle("hidden", view === "style" && !prefs.onboarded);
  $(".views").scrollTop = 0;
  render(view);
}

$$(".tabs button").forEach((b) => b.addEventListener("click", () => go(b.dataset.go)));

function render(view) {
  if (view === "today") renderToday();
  if (view === "thrift") renderThrift();
  if (view === "widget") renderWidgets();
  if (view === "style") renderStyle();
}

/* ---------- 1. style quiz ---------- */

function renderStyle() {
  $("#vibe-chips").innerHTML = VIBES.map(
    (v, i) => `<button class="chip ${prefs.vibes.includes(v) ? "on" : ""}" style="--r:${(i % 3) - 1}deg">${v}</button>`
  ).join("");
  $$("#vibe-chips .chip").forEach((c) =>
    c.addEventListener("click", () => {
      c.classList.toggle("on");
      const v = c.textContent;
      prefs.vibes = c.classList.contains("on") ? [...prefs.vibes, v] : prefs.vibes.filter((x) => x !== v);
    })
  );

  $$(".seg").forEach((seg) => {
    $$("button", seg).forEach((b) => {
      b.classList.toggle("on", b.textContent === prefs[seg.dataset.pref]);
      b.onclick = () => {
        prefs[seg.dataset.pref] = b.textContent;
        $$("button", seg).forEach((x) => x.classList.toggle("on", x === b));
      };
    });
  });

  for (const key of ["budget", "radius"]) {
    const input = $("#" + key);
    input.value = prefs[key];
    $(`#${key}-out`).textContent = prefs[key];
    input.oninput = () => {
      prefs[key] = Number(input.value);
      $(`#${key}-out`).textContent = input.value;
    };
  }

  $("#save-style").textContent = prefs.onboarded ? "save changes" : "build my closet →";
}

$("#save-style").addEventListener("click", () => {
  prefs.onboarded = true;
  offset = 0;
  savePrefs();
  go("today");
});

/* ---------- 2. today's fit ---------- */

function renderToday() {
  const fit = todaysFit();
  $("#today-date").textContent = fmtDate();
  $("#fit-vibe").textContent = fit.vibe;
  $("#fit-img").src = fit.image;

  // numbered stickers on the collage
  $$(".pin", $("#stage")).forEach((p) => p.remove());
  fit.items.forEach((item, i) => {
    const pin = document.createElement("button");
    pin.className = "pin";
    pin.textContent = i + 1;
    pin.style.left = item.pin.x + "%";
    pin.style.top = item.pin.y + "%";
    pin.title = item.name;
    pin.onclick = () => openThriftFor(i);
    $("#stage").appendChild(pin);
  });

  // handwritten list under the collage
  $("#item-list").innerHTML = fit.items
    .map(
      (item, i) => `<li data-i="${i}">
        <span class="num">${i + 1}</span>
        <span class="scrawl">${item.name}</span>
        <span class="price">from $${cheapest(item)}</span>
      </li>`
    )
    .join("");
  $$("#item-list li").forEach((li) => li.addEventListener("click", () => openThriftFor(+li.dataset.i)));

  $("#rotation-note").textContent =
    offset === 0 ? "new fit drops tomorrow at 6am" : `alt pick #${offset} · today's pick is still saved`;
}

$("#next-btn").addEventListener("click", () => { offset++; renderToday(); $(".views").scrollTop = 0; });
$("#like-btn").addEventListener("click", (e) => {
  learn(todaysFit(), +1);
  pop(e.currentTarget, "saved!");
});
$("#skip-btn").addEventListener("click", (e) => {
  learn(todaysFit(), -1);
  pop(e.currentTarget, "noted");
  offset++;
  renderToday();
});

// tiny "saved!" note that floats up from a button
function pop(el, text) {
  const n = document.createElement("span");
  n.className = "pop scrawl";
  n.textContent = text;
  el.appendChild(n);
  setTimeout(() => n.remove(), 900);
}

/* ---------- 3. thrift finds ---------- */

let focusItem = null;
function openThriftFor(i) {
  focusItem = i;
  go("thrift");
}

function renderThrift() {
  const fit = todaysFit();
  $("#thrift-radius").textContent = `within ${prefs.radius} mi · under $${prefs.budget}`;

  // store pins on the sketch map
  $$(".store-pin", $("#map")).forEach((p) => p.remove());
  Object.values(STORES)
    .filter((s) => s.miles <= prefs.radius)
    .forEach((s) => {
      const p = document.createElement("span");
      p.className = "store-pin";
      p.style.left = s.map.x + "%";
      p.style.top = s.map.y + "%";
      p.innerHTML = `<b>●</b> ${s.name}`;
      $("#map").appendChild(p);
    });

  $("#thrift-list").innerHTML = fit.items
    .map((item, i) => {
      const finds = item.finds
        .map((f) => ({ ...f, ...STORES[f.store] }))
        .filter((f) => f.miles <= prefs.radius && f.price <= prefs.budget)
        .sort((a, b) => a.miles - b.miles);
      return `<article class="find-card ${i === focusItem ? "focus" : ""}" id="find-${i}" style="--r:${i % 2 ? 0.8 : -0.8}deg">
        <div class="polaroid"><div class="crop" style="${cropStyle(fit, item, 76)}"></div></div>
        <div class="find-body">
          <h3 class="scrawl">${i + 1}. ${item.name}</h3>
          ${
            finds.length
              ? finds.map((f) => `<div class="listing">
                    <span>${f.name}</span>
                    <span class="dots"></span>
                    <span>${f.miles} mi</span>
                    <span class="price">$${f.price}</span>
                  </div>`).join("")
              : `<p class="type-note">nothing nearby yet — widen your radius or budget</p>`
          }
        </div>
      </article>`;
    })
    .join("");

  if (focusItem !== null) {
    $(`#find-${focusItem}`)?.scrollIntoView({ block: "center" });
    focusItem = null;
  }
}

/* ---------- 4. widgets ---------- */

function renderWidgets() {
  const fit = todaysFit();
  $$(".widget .w-img").forEach((img) => (img.src = fit.image));
  $("#widget-md .w-date").textContent = fmtDate();
  $("#widget-md .w-items").innerHTML = fit.items.slice(0, 3).map((it) => `<li>${it.name}</li>`).join("");
  const total = fit.items.reduce((sum, it) => sum + cheapest(it), 0);
  $("#widget-md .w-thrift").textContent = `full fit thrifted ≈ $${total}`;
}

// tapping a widget "opens the app"
$$(".widget").forEach((w) => w.addEventListener("click", () => go("today")));

/* ---------- boot ---------- */

setInterval(() => {
  $("#clock").textContent = new Date().toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" }).replace(/ [AP]M/, "");
}, 1000);

go(prefs.onboarded ? "today" : "style");
