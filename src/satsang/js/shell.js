import {
  loadData, searchVideos, filterVideos, relatedVideos,
  fmtDur, fmtViews, fmtDate, thumb, tagsForTitle, TAGS, TAG_COLORS,
} from "./lib.js";
import {
  THEME_META, LEVEL_LABEL, TRACKS, trackById, buildTrack,
  loadProgress, saveProgress, toggleStepDone, trackProgress,
  themeLabel, levelLabel,
} from "./learning.js";

/* Native Satsang Sangrah: static library over shipped JSON bundles.
   No scraping, no transcripts, no AI. YouTube iframes play the videos. */

const CH = {
  name: "Raseshwari Devi Ji",
  hindiName: "पूजनीया रासेश्वरी देवी जी",
  handle: "RaseshwariDeviJi",
  subs: "1.4M",
};

const PAGE = 48;

const S = {
  data: null, err: null, tab: "library",
  q: "", tag: "", theme: "", kind: "", scope: "", level: "", sort: "newest",
  limit: PAGE, detailId: null, pathId: null, showAllSteps: {},
  progress: loadProgress(),
};

function esc(s) {
  return String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

function kbFor(id) {
  const v = (S.data.videos || []).find((x) => x.id === id);
  return v ? v.entry : null;
}

function root() { return document.getElementById("satsRoot"); }

/* ---------------- shared bits ---------------- */

function statsBar() {
  const vs = S.data.videos;
  const bhajans = vs.filter((v) => v.bhajan).length;
  const shorts = vs.filter((v) => v.short).length;
  const themes = new Set(vs.map((v) => v.entry.t)).size;
  const items = [
    [vs.length, "discourses & bhajans"],
    [bhajans, "bhajans & kirtans"],
    [shorts, "shorts"],
    [S.data.playlists.length, "playlists"],
    [themes, "themes"],
  ];
  return '<div class="sats-stats">' + items.map((x) => '<div class="sats-stat"><b>' + x[0] + '</b><span>' + x[1] + "</span></div>").join("") + "</div>";
}

function cardHTML(v) {
  const tags = v.tags.slice(0, 2).map((t) => '<span class="sats-tag" style="--tc:' + (TAG_COLORS[t] || "#94a3b8") + '">' + esc(t) + "</span>").join("");
  return '<button class="sats-card" data-act="detail" data-id="' + v.id + '">' +
    '<span class="sats-thumb"><img src="' + thumb(v.id) + '" alt="" loading="lazy" decoding="async">' +
    (v.dur ? '<span class="sats-dur">' + fmtDur(v.dur) + "</span>" : "") +
    (v.short ? '<span class="sats-short">SHORT</span>' : "") + "</span>" +
    '<span class="sats-cbody"><span class="sats-ctitle">' + esc(v.title) + "</span>" +
    '<span class="sats-cmeta">' + fmtViews(v.views) + " views · " + fmtDate(v.date) + "</span>" +
    '<span class="sats-ctags">' + tags + "</span></span></button>";
}

function tabsHTML() {
  const tabs = [["library", "Library"], ["playlists", "Playlists"], ["shorts", "Shorts"], ["paths", "Learning paths"]];
  return '<div class="sats-tabs" role="tablist">' + tabs.map((t) =>
    '<button role="tab" aria-selected="' + (S.tab === t[0]) + '" data-act="tab" data-tab="' + t[0] + '">' + t[1] + "</button>").join("") + "</div>";
}

/* ---------------- library ---------------- */

function libraryList() {
  let out = searchVideos(S.data.videos, S.q);
  out = filterVideos(out, { tag: S.tag, theme: S.theme, kind: S.kind, shorts: S.scope, level: S.level, sort: S.sort });
  return out;
}

function sel(id, label, opts, val) {
  return '<label class="sats-f">' + esc(label) + ' <select id="' + id + '" data-chg="' + id + '">' +
    opts.map((o) => '<option value="' + esc(o[0]) + '"' + (String(val) === String(o[0]) ? " selected" : "") + ">" + esc(o[1]) + "</option>").join("") +
    "</select></label>";
}

function libraryHTML() {
  const list = libraryList();
  const shown = list.slice(0, S.limit);
  let h = '<div class="sats-toolbar"><div class="sats-search"><input id="satsQ" type="search" placeholder="Search discourses, bhajans, topics — “krishna”, “मन”, “gita”…" value="' + esc(S.q) + '" autocomplete="off" aria-label="Search discourses"></div>';
  h += '<div class="sats-filters">';
  h += sel("satsTag", "Theme", [["", "All topics"]].concat(TAGS.map((t) => [t, t])), S.tag);
  h += sel("satsTheme", "Path", [["", "All paths"]].concat(Object.keys(THEME_META).filter((k) => k !== "other" && k !== "promo").map((k) => [k, THEME_META[k].en + " · " + THEME_META[k].hi])), S.theme);
  h += sel("satsKind", "Kind", [["", "All"], ["discourse", "Discourses"], ["bhajan", "Bhajans"]], S.kind);
  h += sel("satsScope", "Length", [["", "All"], ["videos", "Full videos"], ["shorts", "Shorts"]], S.scope);
  h += sel("satsLevel", "Depth", [["", "Any depth"], ["1", "1 · story/song"], ["2", "2 · simple"], ["3", "3 · discourse"], ["4", "4 · deeper"], ["5", "5 · subtle"]], S.level);
  h += sel("satsSort", "Sort", [["newest", "Newest"], ["views", "Most viewed"], ["longest", "Longest"], ["shortest", "Shortest"]], S.sort);
  h += "</div></div>";
  h += '<p class="sats-count">' + list.length + " result" + (list.length === 1 ? "" : "s") + (S.q ? ' for “' + esc(S.q) + "”" : "") + "</p>";
  if (!list.length) return h + '<div class="sats-empty"><p>No discourses match. Try fewer words, or browse a topic above.</p></div>';
  h += '<div class="sats-grid">' + shown.map(cardHTML).join("") + "</div>";
  if (list.length > shown.length) h += '<div class="sats-more"><button class="btn line" data-act="more">Show more (' + (list.length - shown.length) + " remaining)</button></div>";
  return h;
}

/* ---------------- detail ---------------- */

function detailHTML(v) {
  const e = v.entry;
  const rel = relatedVideos(v, S.data.videos, 8);
  let h = '<button class="btn line st-back" data-act="back">← All discourses</button>';
  h += '<article class="sats-detail"><div class="sats-player"><iframe src="https://www.youtube-nocookie.com/embed/' + v.id + '?rel=0" title="' + esc(v.title) + '" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen loading="lazy"></iframe></div>';
  h += '<h2>' + esc(v.title) + "</h2>";
  h += '<p class="sats-cmeta">' + fmtViews(v.views) + " views · " + fmtDate(v.date) + (v.dur ? " · " + fmtDur(v.dur) : "") + "</p>";
  h += '<div class="sats-ctags" style="margin-bottom:12px">' + v.tags.map((t) => '<span class="sats-tag" style="--tc:' + (TAG_COLORS[t] || "#94a3b8") + '">' + esc(t) + "</span>").join("") + "</div>";
  h += '<div class="sats-know"><h4>About this discourse</h4><dl>';
  h += "<dt>Theme</dt><dd>" + esc(themeLabel(e.t, "en")) + " · " + esc(themeLabel(e.t, "hi")) + "</dd>";
  h += "<dt>Depth</dt><dd>Level " + e.l + " — " + esc(levelLabel(e.l, "en")) + " · " + esc(levelLabel(e.l, "hi")) + "</dd>";
  if (e.s) h += "<dt>In brief</dt><dd>" + esc(e.s) + "</dd>";
  if (e.hs) h += "<dt>संक्षेप में</dt><dd>" + esc(e.hs) + "</dd>";
  if (!e.s && !e.hs) h += "<dt>In brief</dt><dd>" + esc(v.title) + " — watch above, or browse related discourses below.</dd>";
  h += "</dl></div>";
  h += '<p class="sats-ytlink"><a class="btn line" target="_blank" rel="noopener" href="https://www.youtube.com/watch?v=' + v.id + '">Watch on YouTube ↗</a></p>';
  if (rel.length) {
    h += '<div class="sec-head"><h2>Related discourses</h2><div class="rule"></div></div><div class="sats-grid">' + rel.map(cardHTML).join("") + "</div>";
  }
  return h + "</article>";
}

/* ---------------- playlists ---------------- */

function playlistsHTML() {
  const pls = S.data.playlists;
  if (!pls.length) return '<div class="sats-empty"><p>Playlists are unavailable offline.</p></div>';
  return '<p class="sats-count">' + pls.length + ' playlists — full episode lists live on YouTube.</p><div class="sats-grid sats-pl">' +
    pls.map((p) => {
      const tag = tagsForTitle(p.title || "")[0] || "";
      return '<div class="sats-card sats-plcard"><span class="sats-thumb"><img src="' + esc(p.thumb || "") + '" alt="" loading="lazy" decoding="async">' +
        '<span class="sats-dur">' + (p.count || "") + " videos</span></span>" +
        '<span class="sats-cbody"><span class="sats-ctitle">' + esc(p.title) + "</span>" +
        '<span class="sats-cmeta">' + esc(p.updated || "") + "</span>" +
        '<span class="sats-cbtns"><a class="btn maroon" target="_blank" rel="noopener" href="https://www.youtube.com/playlist?list=' + p.id + '">Watch on YouTube ↗</a>' +
        (tag ? ' <button class="btn line" data-act="simtag" data-tag="' + esc(tag) + '">Similar in library</button>' : "") + "</span></span></div>";
    }).join("") + "</div>";
}

/* ---------------- shorts ---------------- */

function shortsHTML() {
  const list = S.data.videos.filter((v) => v.short).slice().sort((a, b) => String(b.date).localeCompare(String(a.date)));
  if (!list.length) return '<div class="sats-empty"><p>No shorts catalogued.</p></div>';
  const shown = list.slice(0, S.limit);
  let h = '<p class="sats-count">' + list.length + " shorts — newest first.</p>";
  h += '<div class="sats-grid sats-shorts">' + shown.map(cardHTML).join("") + "</div>";
  if (list.length > shown.length) h += '<div class="sats-more"><button class="btn line" data-act="more">Show more (' + (list.length - shown.length) + " remaining)</button></div>";
  return h;
}

/* ---------------- learning paths ---------------- */

function pathsHTML() {
  if (!S.pathId) {
    return '<p class="sats-count">Four guided journeys through the discourses — stories first, philosophy later.</p><div class="sats-grid">' +
      TRACKS.map((t) => {
        const built = buildTrack(t.id, S.data.videos, kbFor);
        const pr = trackProgress(S.progress, built.track);
        const name = t.name.en + " · " + t.name.hi;
        return '<button class="sats-card" data-act="path" data-id="' + t.id + '"><span class="sats-cbody">' +
          '<span class="sats-ctitle">' + esc(name) + "</span>" +
          '<span class="sats-cmeta">' + esc(t.tagline.en) + "</span>" +
          '<span class="sats-cmeta">' + esc(t.tagline.hi) + "</span>" +
          '<span class="sats-prog"><i style="width:' + pr.pct + '%"></i></span>' +
          '<span class="sats-cmeta">' + pr.done + " / " + pr.total + " steps · " + built.steps.reduce((a, s) => a + s.matchCount, 0) + " discourses</span>" +
          "</span></button>";
      }).join("") + "</div>";
  }
  const t = trackById(S.pathId);
  const built = buildTrack(t.id, S.data.videos, kbFor);
  const done = S.progress[t.id] || [];
  let h = '<button class="btn line st-back" data-act="paths">← All paths</button>';
  h += "<h2>" + esc(t.name.en) + ' <span style="color:var(--muted);font-size:15px">' + esc(t.name.hi) + "</span></h2>";
  h += '<p style="color:var(--muted)">' + esc(t.tagline.en) + "<br>" + esc(t.tagline.hi) + "</p>";
  h += '<div class="sats-steps">' + built.steps.map((st, i) => {
    const isDone = done.indexOf(st.id) >= 0;
    const vids = (S.showAllSteps[st.id] ? st.all : st.items).slice(0, S.showAllSteps[st.id] ? 24 : 6).map((c) => c.video);
    return '<div class="sats-step' + (isDone ? " done" : "") + '"><div class="sats-steph"><span class="sats-stepn">' + (i + 1) + "</span>" +
      "<div><b>" + esc(st.title.en) + "</b> <span style='color:var(--muted)'>" + esc(st.title.hi) + "</span><br>" +
      '<span style="font-size:13.5px;color:var(--muted)">' + esc(st.blurb.en) + "</span></div>" +
      '<button class="btn ' + (isDone ? "line" : "maroon") + '" data-act="stepdone" data-track="' + t.id + '" data-step="' + st.id + '">' + (isDone ? "✓ Done" : "Mark done") + "</button></div>" +
      (st.matchCount ? '<div class="sats-grid sats-mini">' + vids.map(cardHTML).join("") + "</div>" +
        (st.matchCount > vids.length ? '<button class="btn line" data-act="stepmore" data-step="' + st.id + '">Show all ' + st.matchCount + "</button>" : "")
        : '<p class="sats-cmeta">No matching discourses catalogued yet.</p>') + "</div>";
  }).join("") + "</div>";
  return h;
}

/* ---------------- render / events ---------------- */

function viewHTML() {
  if (S.detailId) {
    const v = S.data.videos.find((x) => x.id === S.detailId);
    if (v) return detailHTML(v);
    S.detailId = null;
  }
  if (S.tab === "playlists") return playlistsHTML();
  if (S.tab === "shorts") return shortsHTML();
  if (S.tab === "paths") return pathsHTML();
  return libraryHTML();
}

function render() {
  const r = root();
  if (!r || !S.data) return;
  const y = window.scrollY;
  r.innerHTML = '<div class="sats-head"><p class="sats-kicker">Satsang Sangrah · ' + esc(CH.hindiName) + '</p>' +
    "<h2>" + esc(CH.name) + ' <span class="sats-handle">@' + esc(CH.handle) + " · " + esc(CH.subs) + " subscribers</span></h2>" +
    "<p>The complete discourse library — searchable in Hindi and English, with playlists, shorts and learning paths. Videos play here from YouTube.</p></div>" +
    statsBar() + tabsHTML() + '<div id="satsView">' + viewHTML() + "</div>";
  const q = document.getElementById("satsQ");
  if (q) { q.value = S.q; }
  if (y > 200) { try { window.scrollTo(0, Math.min(y, 400)); } catch (e) {} }
}

let wired = false;
function wire() {
  if (wired) return;
  wired = true;
  document.addEventListener("click", (e) => {
    const r = root();
    if (!r) return;
    const b = e.target && e.target.closest ? e.target.closest("[data-act]") : null;
    if (!b || !r.contains(b)) return;
    const a = b.getAttribute("data-act");
    if (a === "tab") { S.tab = b.getAttribute("data-tab"); S.detailId = null; S.limit = PAGE; render(); }
    else if (a === "detail") { S.detailId = b.getAttribute("data-id"); render(); try { window.scrollTo(0, 0); } catch (x) {} }
    else if (a === "back") { S.detailId = null; render(); }
    else if (a === "more") { S.limit += PAGE; render(); }
    else if (a === "simtag") { S.tab = "library"; S.detailId = null; S.tag = b.getAttribute("data-tag") || ""; S.q = ""; S.limit = PAGE; render(); }
    else if (a === "path") { S.pathId = b.getAttribute("data-id"); render(); try { window.scrollTo(0, 0); } catch (x) {} }
    else if (a === "paths") { S.pathId = null; render(); }
    else if (a === "stepmore") { S.showAllSteps[b.getAttribute("data-step")] = true; render(); }
    else if (a === "stepdone") {
      S.progress = toggleStepDone(S.progress, b.getAttribute("data-track"), b.getAttribute("data-step"));
      saveProgress(S.progress);
      render();
    }
  });
  document.addEventListener("input", (e) => {
    const r = root();
    if (!r) return;
    if (e.target && e.target.id === "satsQ" && r.contains(e.target)) {
      S.q = e.target.value;
      S.detailId = null;
      S.limit = PAGE;
      clearTimeout(S._t);
      S._t = setTimeout(() => {
        const rr = root();
        if (!rr) return;
        const pos = e.target.selectionStart;
        render();
        const nq = document.getElementById("satsQ");
        if (nq) { nq.focus(); try { nq.setSelectionRange(pos, pos); } catch (x) {} }
      }, 220);
    }
  });
  document.addEventListener("change", (e) => {
    const r = root();
    if (!r) return;
    const c = e.target && e.target.getAttribute ? e.target.getAttribute("data-chg") : null;
    if (!c || !r.contains(e.target)) return;
    if (c === "satsTag") S.tag = e.target.value;
    else if (c === "satsTheme") S.theme = e.target.value;
    else if (c === "satsKind") S.kind = e.target.value;
    else if (c === "satsScope") S.scope = e.target.value;
    else if (c === "satsLevel") S.level = e.target.value;
    else if (c === "satsSort") S.sort = e.target.value;
    else return;
    S.detailId = null;
    S.limit = PAGE;
    render();
  });
}

export async function mount() {
  wire();
  const r = root();
  if (!r) return;
  r.innerHTML = '<div class="sats-empty"><p>Opening the discourse library…</p></div>';
  try {
    S.data = await loadData();
  } catch (e) {
    console.error(e);
    if (root()) root().innerHTML = '<div class="sats-empty"><p>The library failed to load. Please reload and try again.</p></div>';
    return;
  }
  if (!root()) return;
  if (S.data.videos.length && !S.data.videos[0].entry) S.data = await loadData();
  render();
}

export function cleanup() {
  const r = root();
  if (r) r.innerHTML = "";
}
