import { isBhajan } from "./kind.js";

/* Static-site port of the Satsang dashboard's pure logic.
   No network scraping, no AI, no kv: the shipped JSON bundles are the source. */

export const TAGS = [
  "Satsang & Pravachan",
  "Bhajan & Kirtan",
  "Bhagwat & Krishna",
  "Life Skills & Motivation",
  "Meditation & Roopdhyan",
  "Festivals & Events",
  "Promo & Highlights",
  "Q&A & Doubts",
  "Upanishad & Vedas",
  "Bhagavad Gita",
  "Ramayan",
  "Live Satsang",
];

export const TAG_COLORS = {
  "Satsang & Pravachan": "#f5a524",
  "Bhajan & Kirtan": "#e879a6",
  "Bhagwat & Krishna": "#5b8def",
  "Life Skills & Motivation": "#2dd4bf",
  "Meditation & Roopdhyan": "#a78bfa",
  "Festivals & Events": "#f97362",
  "Promo & Highlights": "#94a3b8",
  "Q&A & Doubts": "#38bdf8",
  "Upanishad & Vedas": "#facc15",
  "Bhagavad Gita": "#fb923c",
  Ramayan: "#4ade80",
  "Live Satsang": "#ef4444",
};

export const SYNONYMS = {
  krishna: ["कृष्ण", "kanha", "kanhaiya", "krishn", "govind", "gopal", "वृंदावन", "vrindavan", "radha", "राधा"],
  ram: ["राम", "ramayan", "रामायण", "sita", "सीता", "hanuman", "हनुमान"],
  bhajan: ["भजन", "kirtan", "कीर्तन", "song", "sankirtan", "महारास"],
  love: ["प्रेम", "prem", "bhakti", "भक्ति", "devotion"],
  mind: ["मन", "mann", "meditation", "ध्यान", "dhyan", "roopdhyan", "रूपध्यान"],
  god: ["भगवान", "bhagwan", "ishwar", "ईश्वर", "divine", "shri"],
  gita: ["गीता", "geeta", "bhagavad", "गीताप्रवचन"],
  guru: ["गुरु", "gurudev", "महाराज", "kripalu", "कृपालु"],
  life: ["जीवन", "jeevan", "happiness", "खुशी", "सुख", "sukh"],
  death: ["मृत्यु", "mrityu", "मृत्यु", "death", "आत्मा", "atma", "soul"],
  festival: ["जन्माष्टमी", "janmashtami", "holi", "होली", "दिवाली", "diwali", "utsav", "उत्सव"],
  sadhana: ["साधना", "sadhana", "practice", "जप", "jap", "chanting", "पूजा", "pooja"],
};

const TAG_RULES = [
  ["Bhajan & Kirtan", /\b(bhajan|bhajans|kirtan|sankirtan|maharas|गीत|भजन|कीर्तन|महारास)\b/i],
  ["Bhagavad Gita", /\b(geeta|gita|गीता|गीताप्रवचन)\b/i],
  ["Ramayan", /\b(ramayan|ramayana|ram katha|रामायण|रामकथा|ramcharitmanas|manas)\b/i],
  ["Bhagwat & Krishna", /\b(bhagwat|bhagavata|krishna|kanha|krishn|यशोदा|कृष्ण|भागवत|वृंदावन|vrindavan|radha|राधा|gopi|लीला|leela|pastimes)\b/i],
  ["Upanishad & Vedas", /\b(upani[sz]had|upnishad|vedas|vedic|ved|उपनिषद|वेद)\b/i],
  ["Meditation & Roopdhyan", /\b(meditation|meditate|roopdhyan|dhyan|sadhana|jap|ध्यान|रूपध्यान|साधना|जप)\b/i],
  ["Festivals & Events", /\b(janmashtami|janmastami|holi|diwali|deepavali|navratri|navaratri|guru purnima|shivratri|ekadashi|utsav|festival|celebration|जन्माष्टमी|होली|दिवाली|नवरात्रि|गुरु पूर्णिमा|पर्व|त्योहार|उत्सव)\b/i],
  ["Life Skills & Motivation", /\b(life skills|motivation|motivational|happiness|happy|mind management|mind control|stress|anxiety|success|confidence|how to|कैसे|जीवन|खुश|मन)\b/i],
  ["Q&A & Doubts", /\b(q&a|questions|answers|doubt|doubts|प्रश्न|जिज्ञासा|सवाल|समाधान)\b/i],
  ["Live Satsang", /\b(live|livestream|लाइव)\b/i],
  ["Satsang & Pravachan", /\b(satsang|pravachan|discourse|speech|katha|lecture|प्रवचन|सत्संग|कथा|उपदेश|महाराज)\b/i],
  ["Promo & Highlights", /\b(promo|trailer|teaser|highlights|glimpses|shorts|reel|clip|recap)\b/i],
];

export function tagsForTitle(title) {
  const out = [];
  for (const [name, re] of TAG_RULES) if (re.test(title)) out.push(name);
  if (!out.length) out.push("Satsang & Pravachan");
  return out;
}

export const THEME_IDS = [
  "leela", "ramayan", "bhajan", "festival", "bhakti", "guru", "sadhana",
  "mind", "life", "karma", "soul", "gita", "vedanta", "qa", "promo", "other",
];

/* Tag -> theme fallback for videos missing a shipped knowledge entry. */
const TAG_TO_THEME = {
  "Bhajan & Kirtan": "bhajan",
  "Bhagavad Gita": "gita",
  Ramayan: "ramayan",
  "Bhagwat & Krishna": "leela",
  "Upanishad & Vedas": "vedanta",
  "Meditation & Roopdhyan": "mind",
  "Festivals & Events": "festival",
  "Life Skills & Motivation": "life",
  "Q&A & Doubts": "qa",
  "Live Satsang": "satsang",
  "Satsang & Pravachan": "bhakti",
  "Promo & Highlights": "promo",
};

export function normaliseEntry(raw) {
  const e = raw || {};
  const t = THEME_IDS.indexOf(String(e.t)) >= 0 ? String(e.t) : "other";
  const l = Math.max(1, Math.min(5, parseInt(e.l, 10) || 3));
  const a = String(e.a || "a").replace(/[^kya]/g, "") || "a";
  return { t, l, a, s: String(e.s || "").slice(0, 120).trim(), hs: String(e.hs || "").slice(0, 160).trim() };
}

export function fallbackEntry(video) {
  const tags = video.tags && video.tags.length ? video.tags : tagsForTitle(video.title || "");
  let t = "other";
  for (const tg of tags) if (TAG_TO_THEME[tg]) { t = TAG_TO_THEME[tg]; break; }
  if (t === "satsang") t = "bhakti";
  return { t, l: 3, a: "a", s: "", hs: "", fallback: true };
}

export function fmtDur(sec) {
  sec = Math.max(0, Math.floor(sec || 0));
  const h = Math.floor(sec / 3600), m = Math.floor((sec % 3600) / 60), s = sec % 60;
  const mm = h > 0 ? String(m).padStart(2, "0") : String(m);
  return (h > 0 ? h + ":" : "") + mm + ":" + String(s).padStart(2, "0");
}

export function fmtViews(n) {
  n = Number(n) || 0;
  if (n >= 1e7) return (n / 1e7).toFixed(1).replace(/\.0$/, "") + " Cr";
  if (n >= 1e5) return (n / 1e5).toFixed(1).replace(/\.0$/, "") + " L";
  if (n >= 1e3) return (n / 1e3).toFixed(1).replace(/\.0$/, "") + "K";
  return String(n);
}

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
export function fmtDate(iso) {
  if (!iso) return "";
  const m = String(iso).match(/(\d{4})-(\d{2})-(\d{2})/);
  if (!m) return String(iso);
  return MONTHS[+m[2] - 1] + " " + (+m[3]) + ", " + m[1];
}

export function thumb(id) {
  return "https://i.ytimg.com/vi/" + id + "/hqdefault.jpg";
}

function foldLite(s) {
  return String(s || "").toLowerCase();
}

let _cache = null;
export async function loadData() {
  if (_cache) return _cache;
  const base = "src/satsang/data/";
  const [videos, knowledge, playlists, formats] = await Promise.all([
    fetch(base + "videos.json").then((r) => { if (!r.ok) throw new Error("videos " + r.status); return r.json(); }),
    fetch(base + "knowledge.json").then((r) => { if (!r.ok) throw new Error("knowledge " + r.status); return r.json(); }).catch(() => ({})),
    fetch(base + "playlists.json").then((r) => { if (!r.ok) throw new Error("playlists " + r.status); return r.json(); }).catch(() => []),
    fetch(base + "formats.json").then((r) => { if (!r.ok) throw new Error("formats " + r.status); return r.json(); }).catch(() => ({})),
  ]);
  const kb = (knowledge && knowledge.videos) || {};
  const list = (Array.isArray(videos) ? videos : []).map((v) => {
    const raw = kb[v.id];
    const entry = raw ? normaliseEntry(raw) : fallbackEntry(v);
    const short = formats[v.id] === true;
    const hay = foldLite([v.title, (v.tags || []).join(" "), entry.s, entry.hs].join("\n"));
    return { id: v.id, title: v.title || "", dur: v.dur || 0, views: v.views || 0, date: v.date || "", tags: v.tags && v.tags.length ? v.tags : tagsForTitle(v.title || ""), entry, short, bhajan: isBhajan(v), hay };
  });
  _cache = { videos: list, playlists: Array.isArray(playlists) ? playlists : [], formats };
  return _cache;
}

function expandQuery(q) {
  return foldLite(q).split(/[^a-z\u0900-\u097F0-9']+/).filter((t) => t.length > 1);
}

export function searchVideos(videos, q) {
  q = (q || "").trim();
  if (!q) return videos;
  const toks = expandQuery(q);
  if (!toks.length) return videos;
  return videos.filter((v) => toks.every((t) => v.hay.indexOf(t) >= 0 || (SYNONYMS[t] || []).some((s) => v.hay.indexOf(foldLite(s)) >= 0)));
}

export function filterVideos(videos, f) {
  f = f || {};
  let out = videos;
  if (f.tag) out = out.filter((v) => v.tags.indexOf(f.tag) >= 0);
  if (f.theme) out = out.filter((v) => v.entry.t === f.theme);
  if (f.kind === "bhajan") out = out.filter((v) => v.bhajan);
  else if (f.kind === "discourse") out = out.filter((v) => !v.bhajan);
  if (f.shorts === "shorts") out = out.filter((v) => v.short);
  else if (f.shorts === "videos") out = out.filter((v) => !v.short);
  if (f.level) out = out.filter((v) => String(v.entry.l) === String(f.level));
  const sort = f.sort || "newest";
  const by = {
    newest: (a, b) => String(b.date).localeCompare(String(a.date)),
    views: (a, b) => (b.views || 0) - (a.views || 0),
    longest: (a, b) => (b.dur || 0) - (a.dur || 0),
    shortest: (a, b) => (a.dur || 0) - (b.dur || 0),
  }[sort] || ((a, b) => String(b.date).localeCompare(String(a.date)));
  return out.slice().sort(by);
}

export function relatedVideos(video, videos, n) {
  n = n || 8;
  const scored = [];
  for (const v of videos) {
    if (v.id === video.id) continue;
    let s = 0;
    if (v.entry.t === video.entry.t) s += 3;
    for (const t of v.tags) if (video.tags.indexOf(t) >= 0) s += 1;
    if (s > 0) scored.push([s, Math.log10(1 + (v.views || 0)), v]);
  }
  scored.sort((a, b) => b[0] - a[0] || b[1] - a[1]);
  return scored.slice(0, n).map((x) => x[2]);
}
