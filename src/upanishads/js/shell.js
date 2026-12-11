import { h, store, debounce } from "./util.js";
import * as D from "./data.js";
import { state, go } from "./state.js";
import { renderLibrary } from "./views/library.js";
import { renderReader } from "./views/reader.js";
import { renderMahavakyas } from "./views/mahavakyas.js";
import { renderConcepts } from "./views/concepts.js";
import { renderTimeline } from "./views/timeline.js";
import { renderSources } from "./views/sources.js";

const TABS = [
  ["library", "Library"],
  ["read", "Reader"],
  ["mahavakyas", "Mahāvākyas"],
  ["concepts", "Concepts"],
  ["timeline", "Timeline"],
  ["sources", "Sources"],
];

const VIEWS = {
  library: renderLibrary,
  read: renderReader,
  mahavakyas: renderMahavakyas,
  concepts: renderConcepts,
  timeline: renderTimeline,
  sources: renderSources,
};

function mandala(tone = "ink") {
  const ns = "http://www.w3.org/2000/svg";
  const svg = document.createElementNS(ns, "svg");
  svg.setAttribute("viewBox", "0 0 48 48");
  svg.setAttribute("aria-hidden", "true");
  const onGold = tone === "onGold";
  const c = {
    ring: onGold ? "rgba(255, 253, 247, 0.72)" : "var(--gold)",
    strong: onGold ? "#fffdf7" : "var(--saffron)",
    soft: onGold ? "rgba(255, 253, 247, 0.6)" : "var(--gold)",
    core: onGold ? "rgba(255, 253, 247, 0.95)" : "var(--flame)",
    gap: onGold ? "#a5691c" : "var(--bg)",
  };
  const mk = (tag, attrs) => { const e = document.createElementNS(ns, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); return e; };
  svg.append(mk("circle", { cx: 24, cy: 24, r: 21, fill: "none", stroke: c.ring, "stroke-width": 1, opacity: 0.5 }));
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    const x = 24 + Math.cos(a) * 14, y = 24 + Math.sin(a) * 14;
    svg.append(mk("circle", { cx: x, cy: y, r: 4.4, fill: i % 3 === 0 ? c.strong : c.soft, opacity: i % 3 === 0 ? 0.95 : 0.55 }));
  }
  svg.append(mk("circle", { cx: 24, cy: 24, r: 6, fill: c.core }));
  svg.append(mk("circle", { cx: 24, cy: 24, r: 2.2, fill: c.gap }));
  return svg;
}

function tabTarget(name) {
  return name === "read" ? "read/" + (store.prefs.lastReader || "isha") : name;
}

let searchIndex = null;

function buildSearchIndex() {
  searchIndex = { upanishads: [], verses: [], concepts: [], mahavakyas: [] };
  for (const u of D.UPANISHADS) {
    searchIndex.upanishads.push({
      title: u.name, dev: u.dev, sub: u.vedaShort + " · " + u.era, hash: "read/" + u.id,
      hay: [u.name, u.fullName, u.dev, u.meaning, u.summary, u.themes.join(" "), u.keyIdeas.join(" "), u.veda, u.school].join(" ").toLowerCase(),
    });
  }
  for (const v of state.verses) {
    searchIndex.verses.push({
      title: (D.byId[v.id] ? D.byId[v.id].name : v.id) + " · " + v.source, dev: v.sk.slice(0, 44), sub: v.en.slice(0, 120), hash: "read/" + v.id, find: v.sk,
      hay: [v.sk, v.iast, v.en, v.source, v.theme, D.byId[v.id] ? D.byId[v.id].name : ""].join(" ").toLowerCase(),
    });
  }
  for (const c of D.CONCEPTS) {
    searchIndex.concepts.push({ title: c.iast, dev: c.dev, sub: c.en.slice(0, 120), hash: "concepts", find: c.iast, hay: [c.dev, c.iast, c.en, c.tags.join(" ")].join(" ").toLowerCase() });
  }
  for (const m of D.MAHAVAKYAS) {
    searchIndex.mahavakyas.push({ title: m.iast, dev: m.dev, sub: m.en + " — " + m.source, hash: "mahavakyas", hay: [m.dev, m.iast, m.en, m.source].join(" ").toLowerCase() });
  }
}

function runSearch(q) {
  const query = q.trim().toLowerCase();
  if (query.length < 2 || !searchIndex) return [];
  const groups = [];
  const take = (key, label, limit) => {
    const hits = searchIndex[key].filter((x) => x.hay.includes(query)).slice(0, limit);
    if (hits.length) groups.push({ label, items: hits });
  };
  take("upanishads", "Upaniṣads", 4);
  take("verses", "Verses", 6);
  take("mahavakyas", "Mahāvākyas", 4);
  take("concepts", "Concepts", 5);
  return groups;
}

function parseSub(sub) {
  const all = String(sub || "").split("/").filter((x) => x !== "");
  return { name: all[0] || "library", parts: all.slice(1) };
}

let viewBox = null;
let tabsEl = null;
let docCloser = null;
let lastName = null;

function buildBar() {
  const results = h("div", { class: "ud-results", hidden: true });
  const input = h("input", { type: "search", placeholder: "Search verses, texts, ideas…", "aria-label": "Search the database" });
  const wrap = h("div", { class: "ud-search" }, input, results);
  const close = () => { results.hidden = true; };
  const run = debounce(() => {
    const groups = runSearch(input.value);
    results.innerHTML = "";
    if (!groups.length) { results.hidden = true; return; }
    for (const g of groups) {
      results.append(h("div", { class: "sr-group" }, g.label));
      for (const it of g.items) {
        results.append(h("button", {
          class: "sr-item",
          onclick: () => { if (it.find) state.find = it.find; close(); input.value = ""; go(it.hash); },
        }, h("div", { class: "t" }, it.title), h("div", { class: "d" }, it.dev ? h("span", { class: "dev" }, it.dev + "  ") : null, it.sub)));
      }
    }
    results.hidden = false;
  }, 140);
  input.addEventListener("input", run);
  input.addEventListener("focus", () => { if (input.value.trim().length > 1) run(); });
  docCloser = (e) => { if (!wrap.contains(e.target)) close(); };
  document.addEventListener("click", docCloser);

  tabsEl = h("div", { class: "chips ud-tabs" });
  for (const [name, label] of TABS) {
    tabsEl.append(h("button", {
      class: "chip", dataset: { tab: name },
      onclick: () => go(tabTarget(name)),
    }, label));
  }

  return h("div", { class: "ud-bar" },
    h("div", { class: "ud-brand" }, mandala(), h("span", {}, "Vedānta Database")),
    tabsEl,
    wrap,
  );
}

function renderView(route) {
  if (!viewBox || !viewBox.isConnected) return;
  const fn = VIEWS[route.name] || renderLibrary;
  for (const b of tabsEl.querySelectorAll("button")) {
    b.classList.toggle("on", b.dataset.tab === route.name || (route.name === "read" && b.dataset.tab === "read"));
  }
  viewBox.innerHTML = "";
  try {
    const node = fn(route);
    if (node && node.then) node.then((n) => { if (viewBox && viewBox.isConnected && n) viewBox.append(n); });
    else if (node) viewBox.append(node);
  } catch (err) {
    console.error(err);
    viewBox.append(h("div", { class: "empty" }, h("div", { class: "big dev" }, "क्षमस्व"), h("p", {}, "Something went wrong rendering this view.")));
  }
  if (lastName !== route.name) {
    lastName = route.name;
    try { window.scrollTo(0, 0); } catch (e) {}
  }
}

export async function mount(sub) {
  const root = document.getElementById("udRoot");
  if (!root) return;
  if (!root.dataset.built) {
    root.dataset.built = "1";
    await store.init();
    try { state.verses = await D.loadVerses(); } catch (e) { state.verses = []; }
    buildSearchIndex();
    state.route = () => renderView(parseSub(window.__udSub || ""));
    root.append(buildBar());
    viewBox = h("div", { class: "ud-view" });
    root.append(viewBox);
  }
  renderView(parseSub(sub));
}

export function cleanup() {
  if (docCloser) { try { document.removeEventListener("click", docCloser); } catch (e) {} docCloser = null; }
  viewBox = null;
  tabsEl = null;
  lastName = null;
}
