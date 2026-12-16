/* =========================================================
   fashn — prototype logic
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
  saved: [],          // ids of fits the user hearted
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

// Whole days since 1970 in local time: changes once per day, used to rotate fits.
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
function ranked() {
  return [...FITS].sort((a, b) => scoreFit(b) - scoreFit(a));
}
function todaysFit() {
  const list = ranked();
  return list[(dayNumber() + offset) % list.length];
}

function learn(fit, delta) {
  for (const tag of fit.tags) prefs.tagScores[tag] = (prefs.tagScores[tag] || 0) + delta;
  savePrefs();
}

/* ---------- helpers ---------- */

// "baggy denim" -> "Baggy denim", "y2k" -> "Y2K"
const nice = (s) => (s[0].toUpperCase() + s.slice(1)).replace(/y2k/i, "Y2K");
const fmtDate = (opts) => new Date().toLocaleDateString("en-US", opts);
const cheapest = (item) => Math.min(...item.finds.map((f) => f.price));
const fitTotal = (fit) => fit.items.reduce((sum, it) => sum + cheapest(it), 0);

// Background style that crops one item out of the flat-lay, centred on its pin.
function cropStyle(fit, item, size) {
  const w = size * item.zoom;      // rendered image width
  const h = w * (2000 / 1125);     // rendered image height (sample images are 1125x2000)
  const x = size / 2 - (item.pin.x / 100) * w;
  const y = size / 2 - (item.pin.y / 100) * h;
  return `background-image:url(${fit.image});background-size:${w}px ${h}px;background-position:${x}px ${y}px`;
}

// Small toast that floats up from a button.
function pop(el, text) {
  const n = document.createElement("span");
  n.className = "pop";
  n.textContent = text;
  el.appendChild(n);
  setTimeout(() => n.remove(), 1000);
}

/* ---------- navigation ---------- */

function go(view) {
  $$(".view").forEach((v) => v.classList.toggle("active", v.dataset.view === view));
  $$(".tabs button").forEach((b) => b.classList.toggle("active", b.dataset.go === view));
  $(".tabs").classList.toggle("hidden", view === "style" && !prefs.onboarded);
  $(".views").scrollTop = 0;
  render(view);
}

$$("[data-go]").forEach((b) => b.addEventListener("click", () => go(b.dataset.go)));

function render(view) {
  const fit = todaysFit();
  document.documentElement.style.setProperty("--tint", fit.tint || "#ece8e3");
  if (view === "today") renderToday(fit);
  if (view === "thrift") renderThrift(fit);
  if (view === "widget") renderWidgets(fit);
  if (view === "style") renderStyle();
}

/* ---------- 1. style quiz ---------- */

function setFill(input) {
  const pct = ((input.value - input.min) / (input.max - input.min)) * 100;
  input.style.setProperty("--fill", pct + "%");
}

function renderStyle() {
  $("#style-step").textContent = prefs.onboarded ? "Your preferences" : "Let's get started";
  $("#save-style").textContent = prefs.onboarded ? "Save changes" : "Continue";

  $("#vibe-chips").innerHTML = VIBES.map(
    (v) => `<button class="chip ${prefs.vibes.includes(v) ? "on" : ""}" data-v="${v}">${nice(v)}</button>`
  ).join("");
  $$("#vibe-chips .chip").forEach((c) =>
    c.addEventListener("click", () => {
      c.classList.toggle("on");
      const v = c.dataset.v;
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
    setFill(input);
    input.oninput = () => {
      prefs[key] = Number(input.value);
      $(`#${key}-out`).textContent = input.value;
      setFill(input);
    };
  }
}

$("#save-style").addEventListener("click", () => {
  prefs.onboarded = true;
  offset = 0;
  savePrefs();
  go("today");
});

/* ---------- 2. today's fit ---------- */

function renderToday(fit) {
  $("#today-date").textContent = fmtDate({ weekday: "long", month: "short", day: "numeric" });
  $("#fit-vibe").textContent = nice(fit.vibe);
  $("#fit-count").textContent = `${ranked().indexOf(fit) + 1} / ${FITS.length}`;
  $("#fit-img").src = fit.image;
  $("#fit-total").textContent = "$" + fitTotal(fit);
  $("#like-btn").classList.toggle("on", prefs.saved.includes(fit.id));

  // hotspots on the photo
  $$(".spot, .spot-label", $("#stage")).forEach((el) => el.remove());
  fit.items.forEach((item, i) => {
    const spot = document.createElement("button");
    spot.className = "spot";
    spot.style.left = item.pin.x + "%";
    spot.style.top = item.pin.y + "%";
    spot.setAttribute("aria-label", item.name);
    spot.onclick = (e) => { e.stopPropagation(); toggleLabel(spot, item, i); };
    $("#stage").appendChild(spot);
  });

  // item carousel
  $("#item-row").innerHTML = fit.items
    .map(
      (item, i) => `<button class="item-card" data-i="${i}">
        <div class="thumb" style="${cropStyle(fit, item, 132)}"></div>
        <div class="name">${nice(item.name)}</div>
        <div class="from">from <b>$${cheapest(item)}</b></div>
      </button>`
    )
    .join("");
  $$("#item-row .item-card").forEach((c) => c.addEventListener("click", () => openThriftFor(+c.dataset.i)));

  $("#rotation-note").textContent =
    offset === 0 ? "A new fit drops tomorrow at 6am." : "Browsing alternates · today's pick is still saved.";
}

// Tap a hotspot: show a label pill above it; tap the label to see thrift finds.
function toggleLabel(spot, item, i) {
  const wasOpen = spot.classList.contains("open");
  $$(".spot", $("#stage")).forEach((s) => s.classList.remove("open"));
  $(".spot-label", $("#stage"))?.remove();
  if (wasOpen) return;
  spot.classList.add("open");
  const label = document.createElement("button");
  label.className = "spot-label";
  label.style.left = Math.min(Math.max(item.pin.x, 24), 76) + "%";
  label.style.top = item.pin.y + "%";
  label.innerHTML = `${nice(item.name)} <small>$${cheapest(item)} →</small>`;
  label.onclick = (e) => { e.stopPropagation(); openThriftFor(i); };
  $("#stage").appendChild(label);
}
$("#hero").addEventListener("click", () => {
  $$(".spot", $("#stage")).forEach((s) => s.classList.remove("open"));
  $(".spot-label", $("#stage"))?.remove();
});

$("#next-btn").addEventListener("click", () => { offset++; render("today"); $(".views").scrollTop = 0; });
$("#shop-btn").addEventListener("click", (e) => { e.stopPropagation(); go("thrift"); });

$("#like-btn").addEventListener("click", (e) => {
  e.stopPropagation();
  const fit = todaysFit();
  const btn = e.currentTarget;
  if (prefs.saved.includes(fit.id)) {
    prefs.saved = prefs.saved.filter((id) => id !== fit.id);
    btn.classList.remove("on");
    savePrefs();
  } else {
    prefs.saved.push(fit.id);
    btn.classList.add("on");
    learn(fit, +1);
    pop(btn, "Saved");
  }
});

$("#skip-btn").addEventListener("click", (e) => {
  e.stopPropagation();
  learn(todaysFit(), -1);
  pop(e.currentTarget, "Got it");
  setTimeout(() => { offset++; render("today"); }, 350);
});

/* ---------- 3. thrift finds ---------- */

let focusItem = null;
function openThriftFor(i) {
  focusItem = i;
  go("thrift");
}

function renderThrift(fit) {
  $("#thrift-meta").textContent = `Within ${prefs.radius} mi · under $${prefs.budget}`;

  // store pins on the placeholder map
  $$(".store-pin", $("#map")).forEach((p) => p.remove());
  Object.values(STORES)
    .filter((s) => s.miles <= prefs.radius)
    .forEach((s) => {
      const p = document.createElement("span");
      p.className = "store-pin";
      p.style.left = s.map.x + "%";
      p.style.top = s.map.y + "%";
      p.textContent = s.name;
      $("#map").appendChild(p);
    });

  $("#thrift-list").innerHTML = fit.items
    .map((item, i) => {
      const finds = item.finds
        .map((f) => ({ ...f, ...STORES[f.store] }))
        .filter((f) => f.miles <= prefs.radius && f.price <= prefs.budget)
        .sort((a, b) => a.miles - b.miles);
      return `<article class="find-card ${i === focusItem ? "focus" : ""}" id="find-${i}">
        <div class="find-head">
          <div class="thumb" style="${cropStyle(fit, item, 56)}"></div>
          <div>
            <h3>${nice(item.name)}</h3>
            <p>${finds.length ? `${finds.length} nearby · from $${Math.min(...finds.map((f) => f.price))}` : "None nearby yet"}</p>
          </div>
        </div>
        ${
          finds.length
            ? finds.map((f) => `<div class="listing">
                  <span class="store">${f.name}</span>
                  <span class="dist">${f.miles} mi</span>
                  <span class="price">$${f.price}</span>
                </div>`).join("")
            : `<p class="empty">Try a bigger radius or budget in Style.</p>`
        }
      </article>`;
    })
    .join("");

  if (focusItem !== null) {
    $(`#find-${focusItem}`)?.scrollIntoView({ block: "center" });
    focusItem = null;
  }
}

/* ---------- 4. widgets ---------- */

function renderWidgets(fit) {
  $$(".widget .w-img").forEach((img) => (img.src = fit.image));
  $(".w-md .w-date").textContent = fmtDate({ weekday: "short", month: "short", day: "numeric" });
  $(".w-md .w-items").innerHTML = fit.items.slice(0, 3).map((it) => `<li>${nice(it.name)}</li>`).join("");
  $(".w-md .w-total").textContent = `Full fit ≈ $${fitTotal(fit)} thrifted`;
}

// tapping a widget "opens the app"
$$(".widget").forEach((w) => w.addEventListener("click", () => go("today")));

/* ---------- boot ---------- */

const tick = () => {
  $("#clock").textContent = new Date().toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" }).replace(/ [AP]M/, "");
};
tick();
setInterval(tick, 10000);

go(prefs.onboarded ? "today" : "style");
