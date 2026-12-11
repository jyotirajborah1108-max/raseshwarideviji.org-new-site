import { h, store, loader, esc, toIast, copyToClipboard } from "../util.js";
import * as D from "../data.js";
import { state, go } from "../state.js";
import { versePreview } from "../components.js";
import { openTranslatorNote } from "../translator-note.js";
import { SLIPS, slipsIn, slipLabel, slipSearchUrl } from "../data/slips.js";

const SCRIPT_MODES = [["dev", "देवनागरी"], ["iast", "IAST"], ["both", "Both"]];

/* A transcribed word the scanner got wrong is underlined in the English, and the
   note beneath it says what the scan prints and what it should read. `slipsIn`
   matches on the printed string, so the note follows whichever translation is
   displayed. */
function markSlips(text, slips) {
  let html = esc(text);
  for (const s of slips) { const f = esc(s.found); html = html.split(f).join(`<span class="ven-slip">${f}</span>`); }
  return html;
}

function slipLine(s) {
  const read = s.reading
    ? `the word is <b>${esc(s.reading)}</b>${s.dev ? ` (<span class="vn-dev">${esc(s.dev)}</span>)` : ""}${s.gloss ? `, “${esc(s.gloss)}”` : ""}`
    : "a transcription slip";
  return `<b>“${esc(s.found)}”</b> &rarr; ${read}.`;
}

function renderSlips(noteEl, slips, activeKey) {
  const T = D.TRANSLATORS[activeKey] || { label: "English" };
  const rows = SLIPS.filter((s) => !slips.includes(s)).sort((a, b) => slipLabel(a).localeCompare(slipLabel(b)));
  const body = h("div", { class: "vn-body" });
  for (const s of slips) {
    const p = h("p", { class: "vn-slip" });
    p.innerHTML = slipLine(s)
      + `<span class="vn-fix">Likely reading — “${esc(s.fix)}”</span>`
      + `<span class="vn-why">${esc(s.why)} <a class="vn-verify" href="${esc(slipSearchUrl(s))}" target="_blank" rel="noopener">search the web</a></span>`;
    body.append(p);
  }
  const list = h("div", { class: "vn-list", hidden: true });
  let built = false;
  const more = h("button", { type: "button", class: "vn-more", "aria-expanded": "false" }, `Other slips like this (${rows.length}) ▾`);
  more.addEventListener("click", () => {
    if (!built) {
      list.append(h("div", { class: "vn-list-head" }, "Other places a scan has slipped — click to jump"));
      for (const s of rows) {
        list.append(h("button", { type: "button", class: "vn-item", onclick: () => { state.slip = s.found; go("read/" + s.id); } },
          h("span", { class: "vn-item-where" }, slipLabel(s)),
          h("span", { class: "vn-item-txt" }, `“${s.found}” → ${s.reading || "slip"}`),
        ));
      }
      built = true;
    }
    const open = list.hidden;
    list.hidden = !open;
    more.setAttribute("aria-expanded", String(open));
    more.textContent = (open ? "Hide" : `Other slips like this (${rows.length})`) + (open ? " ▴" : " ▾");
  });
  noteEl.replaceChildren(
    h("div", { class: "vn-head" },
      h("span", { class: "vn-badge" }, "Transcription note"),
      h("span", { class: "vn-src" }, T.label + "'s scan, not a paraphrase"),
    ),
    body, more, list,
  );
}

function picker(current, onPick) {
  const sel = h("select", { class: "tool-input", style: { minWidth: "180px" } });
  for (const u of D.UPANISHADS) {
    const o = h("option", { value: u.id, selected: u.id === current }, `${u.name} — ${u.dev}`);
    sel.append(o);
  }
  sel.addEventListener("change", () => onPick(sel.value));
  return sel;
}

function hl(text, q) {
  const safe = esc(text);
  if (!q || q.length < 2) return safe;
  try {
    const re = new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "gi");
    return safe.replace(re, (m) => `<span class="hl">${m}</span>`);
  } catch (e) { return safe; }
}

export function renderReader(route) {
  const id = (route.parts && route.parts[0]) || store.prefs.lastReader || "isha";
  const u = D.byId[id] || D.UPANISHADS[0];
  store.setPref("lastReader", u.id);
  const translators = D.translatorList(u);
  let translator = translators.indexOf(store.prefs.translator) >= 0 ? store.prefs.translator : translators[0];

  const root = h("div", { class: "view" });
  const head = h("div", { class: "reader-top" });
  const toolsWrap = h("div");
  const tocWrap = h("div");
  const keyWrap = h("div");
  const body = h("div");
  const status = h("div", { class: "empty" }, h("div", { style: { fontFamily: "var(--dev)", fontSize: "2rem", color: "var(--gold)" } }, u.dev), h("div", { style: { marginTop: "10px" } }, loader()));

  root.append(head, toolsWrap, keyWrap, tocWrap, status, body);
  applyFont(root);

  function applyFont(el) { el.style.setProperty("--sk-size", (store.prefs.fontSize || 1.32) + "rem"); }

  // ---- header ----
  head.append(
    h("div", {},
      h("div", { class: "eyebrow" }, u.vedaShort + " · " + u.era + " · " + u.period),
      h("h2", { class: "rtitle" }, u.name + " Upaniṣad"),
      h("div", { class: "rdev" }, u.dev),
      h("div", { class: "reader-meta" },
        h("span", { class: "chip gold" }, u.mantras + " mantras (traditional)"),
        h("span", { class: "chip" }, u.form),
        h("span", { class: "chip" }, u.school),
        h("span", { class: "chip teal" }, translators.length > 1 ? "English · " + translators.length + " translations" : "English · Hume"),
      ),
      h("p", { class: "muted", style: { maxWidth: "62ch" } }, u.summary),
      h("p", { class: "muted small", style: { maxWidth: "62ch", marginTop: "10px" } },
        "English: ", translators.map((k) => D.TRANSLATORS[k].full + " (" + D.TRANSLATORS[k].year + ")").join(" · "),
        " — ", h("button", { class: "inline-link", onclick: () => go("sources") }, "sources & method →"),
      ),
    ),
    h("div", { style: { marginLeft: "auto", textAlign: "right" } },
      h("div", { class: "eyebrow", style: { marginBottom: "6px" } }, "Switch text"),
      picker(u.id, (nid) => { state.target = null; state.find = null; go("read/" + nid); }),
    ),
  );

  // ---- key verses ----
  const keys = state.verses.filter((v) => v.id === u.id);
  if (keys.length) {
    const wrap = h("div", { class: "section" },
      h("div", { class: "section-head" }, h("h2", {}, "Key verses"), h("span", { class: "hint" }, "curated, with translation")),
      h("div", { class: "grid cols-3" }, ...keys.map((v) => versePreview(v))),
    );
    keyWrap.append(wrap);
  }

  // ---- async load ----
  let token = 0;
  (async () => {
    const my = ++token;
    const doc = await D.sanskrit(u.id);
    const tdocs = {};
    for (const k of translators) tdocs[k] = await D.loadTranslation(u.id, k);
    if (my !== token) return;
    status.remove();
    if (!doc) {
      body.append(h("div", { class: "empty" }, h("div", { class: "big dev" }, "क्षम्यताम्"), h("p", {}, "The Sanskrit text for this Upaniṣad could not be loaded.")));
      return;
    }
    const sections = D.buildSections(u.id, doc);
    /* Every translator's text is aligned up front, not just the one selected:
       the per-verse version switch has to know which translations actually
       exist for a given slot (a translator often prints nothing there), and
       fall back gracefully when the toolbar's choice is blank but another
       translation is not. `verseTrans` remembers a per-verse override. */
    const engBy = {};
    for (const k of translators) engBy[k] = D.englishFor(u.id, k, tdocs[k], sections);
    const verseTrans = new Map();

    let script = store.prefs.script || "dev";
    let showEn = store.prefs.english !== false;
    let query = "";

    const tools = h("div", { class: "reader-tools" });
    const toc = h("div", { class: "toc" });
    toolsWrap.append(tools);
    tocWrap.append(toc);
    const rendered = [];

    function paintTools() {
      tools.innerHTML = "";
      const scriptGrp = h("div", { class: "grp" });
      for (const [m, lab] of SCRIPT_MODES) scriptGrp.append(h("button", { class: script === m ? "on" : "", onclick: () => { script = m; store.setPref("script", m); ensureIast().then(() => { paintTools(); paintAll(); }); } }, lab));
      const sizeGrp = h("div", { class: "grp" },
        h("button", { title: "Smaller", onclick: () => resize(-0.08) }, "A−"),
        h("button", { title: "Larger", onclick: () => resize(0.08) }, "A+"),
      );
      const search = h("input", { type: "search", placeholder: "Find in text…", value: query });
      search.addEventListener("input", () => { query = search.value; applyFilter(); });
      const single = translators.length === 1;
      const transGrp = h("div", { class: "grp version-grp", title: single ? "English translation version" : "Switch between English translation versions" },
        h("span", { class: "grp-label" }, "Version"),
        ...translators.map((k) => {
          const T = D.TRANSLATORS[k];
          return h("button", {
            class: (translator === k ? "on" : "") + (single ? " static" : ""),
            title: single ? T.full + ", " + T.year + " — the only English translation carried for this text"
              : "Switch to " + T.full + ", " + T.year,
            onclick: () => {
              if (single || translator === k) return;
              translator = k; store.setPref("translator", k);
              verseTrans.clear();
              paintTools(); paintAll();
            },
          }, T.label);
        }),
      );
      tools.append(...[scriptGrp, sizeGrp, transGrp, search,
        h("button", { class: "chip" + (showEn ? " on" : ""), onclick: () => { showEn = !showEn; store.setPref("english", showEn); paintAll(); } }, "Translation"),
        h("span", { class: "hint", style: { marginLeft: "auto" } }, sections.length + " sections · " + sections.reduce((a, s) => a + s.verses.length, 0) + " numbered verses"),
      ].filter(Boolean));
    }
    function resize(d) {
      const v = Math.min(2.4, Math.max(0.9, (store.prefs.fontSize || 1.32) + d));
      store.setPref("fontSize", Math.round(v * 100) / 100);
      applyFont(root);
    }

    let iastReady = false, iastPromise = null;
    function ensureIast() {
      if (iastReady) return Promise.resolve();
      if (iastPromise) return iastPromise;
      iastPromise = (async () => {
        const todo = [];
        for (const s of sections) for (const v of s.verses) if (!v._iast) todo.push(v);
        for (const v of todo) { try { v._iast = await toIast(v.text); } catch (e) { v._iast = ""; break; } }
        iastReady = true;
      })();
      return iastPromise;
    }

    function verseBody(v, si, vi) {
      const key = si + ":" + vi;
      const box = h("div", { class: "vbody" });
      if (script === "dev" || script === "both") box.append(h("div", { class: "vsk", html: hl(v.text, query) }));
      if (script === "iast" || script === "both") box.append(h("div", { class: "viast", html: hl(v._iast || (script === "iast" ? "…" : ""), query) }));

      // Which translators have something to print for THIS verse.
      const avail = translators.filter((k) => engBy[k] && engBy[k][si] && engBy[k][si][vi]);
      // The verse's own choice wins; otherwise the toolbar's, or — if that
      // translator is silent here — the first translation that is not.
      const activeFor = () => {
        const pick = verseTrans.get(key);
        if (pick && avail.includes(pick)) return pick;
        if (avail.includes(translator)) return translator;
        return avail[0] || null;
      };
      let enEl = null;
      let noteEl = null;
      if (showEn && avail.length) {
        enEl = h("div", { class: "ven" });
        noteEl = h("div", { class: "ven-note", hidden: true });
        box.append(enEl, noteEl);
      }

      const transBtns = [];
      let transGrp = null;
      if (showEn) {
        transGrp = h("span", { class: "vb-trans" });
        if (avail.length) {
          transGrp.append(h("span", { class: "vbt-label" }, "Translation"));
          for (const k of avail) {
            const T = D.TRANSLATORS[k];
            const only = avail.length === 1;
            const btn = h("button", {
              type: "button", class: "vbt" + (only ? " static" : ""),
              title: only ? T.full + ", " + T.year + " — the only English translation carried for this text"
                : "Read this verse in " + T.full + ", " + T.year,
              onclick: (e) => {
                e.stopPropagation();
                if (only || k === activeFor()) return;
                verseTrans.set(key, k);
                paintVerses();
              },
            }, T.label);
            transBtns.push([k, btn]);
            transGrp.append(btn);
          }
        } else {
          transGrp.append(h("span", { class: "vbt-none" }, "no English for this verse"));
        }
      }
      function paintVerses() {
        const active = activeFor();
        const text = active ? engBy[active][si][vi] : "";
        const slips = active ? slipsIn(text) : [];
        if (enEl) {
          if (slips.length) enEl.innerHTML = markSlips(text, slips);
          else enEl.textContent = text;
        }
        if (noteEl) {
          if (slips.length && showEn) { renderSlips(noteEl, slips, active); noteEl.hidden = false; }
          else { noteEl.hidden = true; noteEl.replaceChildren(); }
        }
        for (const [k, btn] of transBtns) btn.classList.toggle("on", k === active);
      }
      paintVerses();

      const copy = h("button", { onclick: (e) => { e.stopPropagation(); copyText(v.text + (v.source ? " — " + v.source : ""), copy); } }, "copy");
      const info = h("button", {
        type: "button", class: "vb-info",
        title: "About these translations — who they are, how they differ, how far to trust them",
        "aria-label": "About these translations",
        onclick: (e) => { e.stopPropagation(); openTranslatorNote(activeFor()); },
      }, "i");
      const node = h("div", { class: "verse", id: `v-${u.id}-${si}-${vi}` },
        h("div", { class: "vnum" }, v.ref),
        box,
        h("div", { class: "vb" }, transGrp, copy, info),
      );
      node._en = () => (enEl ? enEl.textContent : "");
      return node;
    }

    let lastWanted = null;
    function buildAll() {
      rendered.length = 0;
      body.innerHTML = "";
      toc.innerHTML = "";
      sections.forEach((s, si) => {
        const label = (s.native || "") + (s.label ? (s.native ? " · " : "") + s.label : "");
        const sec = h("div", { class: "sec", id: `s-${si}` },
          h("div", { class: "sec-title dev" }, label),
        );
        for (const [vi, v] of s.verses.entries()) { const n = verseBody(v, si, vi); sec.append(n); rendered.push({ node: n, v, si, vi, sec }); }
        body.append(sec);
        toc.append(h("button", { onclick: () => scrollToSec(si) }, `§${si + 1}`));
      });
    }
    function scrollToSec(si) {
      const el = document.getElementById(`s-${si}`);
      if (el) { el.scrollIntoView({ behavior: "smooth", block: "start" }); }
    }
    function paintAll() {
      buildAll();
      applyFilter();
    }
    function applyFilter() {
      const q = query.trim().toLowerCase();
      const secsSeen = new Set();
      for (const item of rendered) {
        const tr = item.node._en ? item.node._en() : "";
        const hay = [item.v.text, item.v._iast || "", tr || ""].join(" ").toLowerCase();
        const hit = q.length < 2 || hay.includes(q);
        item.node.hidden = !hit;
        if (hit) secsSeen.add(item.si);
      }
      sections.forEach((s, si) => { const el = document.getElementById(`s-${si}`); if (el) el.hidden = q.length >= 2 && !secsSeen.has(si); });
      if (q.length >= 2) { const first = rendered.find((r) => !r.node.hidden); if (first && first !== lastWanted) { lastWanted = first; first.node.scrollIntoView({ block: "center", behavior: "smooth" }); } }
    }

    paintTools();
    const needIast = script === "iast" || script === "both";
    if (needIast) { await ensureIast(); }
    paintAll();

    /* Jump to a deep-linked verse. The jump aligns to the WORD that was clicked
       where there is one (a slip's `.ven-slip` span inside the verse) and to the
       verse's top otherwise. Aligning to the verse alone is not enough: a verse
       block here can be thousands of pixels tall (Kauṣītaki 7 is ~3000px), so
       landing on its top left the flagged word far below the fold and the
       reader still had to hunt for it. `scrollIntoView` is used rather than a
       hand-computed offset because during mount the measured `rect.top` is a
       transient (on the big texts it reads as though the verse sat at the very
       bottom of the document for several seconds before a single reflow snaps
       it to its real place), which made a computed `scrollTo` land thousands of
       pixels off. The jump is therefore re-asserted every frame until the
       document's scroll height has stopped changing for a good while (that
       reflow is the thing that moves the target), with a hard cap, and is
       cancelled the moment the reader takes over with a scroll/key. */
    function jumpTo(node, flash, markerText) {
      if (flash) node.classList.add("flash");
      const start = performance.now();
      let cancelled = false;
      const cancel = () => { cancelled = true; };
      const evs = ["wheel", "touchstart", "mousedown", "keydown"];
      for (const ev of evs) window.addEventListener(ev, cancel, { passive: true, once: true });
      const cleanup = () => { for (const ev of evs) window.removeEventListener(ev, cancel); };
      let lastH = -1, lastChange = start;
      const tick = () => {
        if (cancelled || !node.isConnected) { cleanup(); return; }
        const h = document.documentElement.scrollHeight;
        if (h !== lastH) { lastH = h; lastChange = performance.now(); }
        const marker = markerText
          ? [...node.querySelectorAll(".ven-slip")].find((s) => s.textContent === markerText) || null
          : null;
        if (marker) {
          const r = marker.getBoundingClientRect();
          const vh = window.innerHeight || 600;
          const want = Math.max(96, Math.round(vh * 0.28));
          const y = window.scrollY + r.top - want;
          window.scrollTo({ top: Math.max(0, y), behavior: "auto" });
        } else node.scrollIntoView({ behavior: "auto", block: "start" });
        const now = performance.now();
        if (now - lastChange > 6000 || now - start > 12000) { cleanup(); return; }
        requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
      if (flash) setTimeout(() => node.classList.remove("flash"), 3200);
    }

    // deep-link / find handling
    if (state.slip) {
      const f = state.slip;
      const hit = rendered.find((r) => (r.node._en ? r.node._en() : "").indexOf(f) >= 0);
      if (hit) jumpTo(hit.node, true, f);
      state.slip = null;
    } else if (state.find) {
      const q = state.find;
      const hit = rendered.find((r) => r.v.text.includes(q) || q.includes(r.v.text));
      if (hit) jumpTo(hit.node, true);
      state.find = null;
    } else if (state.target && state.target.ref) {
      const hit = rendered.find((r) => String(r.v.ref) === String(state.target.ref));
      if (hit) jumpTo(hit.node, false);
    }
    state.target = null;
  })();

  return root;
}

async function copyText(text, btn) {
  const old = btn.textContent;
  let ok = false;
  try { ok = await copyToClipboard(text); } catch (e) { ok = false; }
  btn.textContent = ok ? "copied ✓" : "copy failed";
  setTimeout(() => { btn.textContent = old; }, 1400);
}
