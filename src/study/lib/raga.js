// raga.js — the theory the music bed is built from.
//
// A raga is not a scale but a way of moving: which swaras exist, which of them
// belong to the way up and which to the way down (aroha/avaroha), which two
// carry the weight and are rested on (vadi/samvadi), and the handful of phrases
// that make it recognisable (pakad). A tala is a cycle of matras grouped into
// vibhags, with a sam — the weighted first matra the phrases resolve onto — and
// talis (claps) and khalis (empty beats) inside it. Laya is the tempo of the
// matra: vilambit (slow), madhya (middle), drut (fast). Which raga suits which
// hour is the prahar: the day is eight three-hour periods from first light.
//
// This file holds that as data plus a small phrase engine, and turns a raga, a
// tala and a tempo into note events — { t, dur, v, gain, kind }. It never touches
// the Web Audio API; instruments.js sounds what comes out, which keeps the
// theory testable on its own (src/tools/test-ragas.mjs).

// ---------------------------------------------------------------- swaras
// The twelve swaras, S r R g G m M P d D n N: upper case is the shuddha
// (natural) swara, lower case its komal (flattened) form, and for the fourth m
// is shuddha while M is tivra (raised).
const PC = { S: 0, r: 1, R: 2, g: 3, G: 4, m: 5, M: 6, P: 7, d: 8, D: 9, n: 10, N: 11 };
export const SWARA_NAMES = ["S", "r", "R", "g", "G", "m", "M", "P", "d", "D", "n", "N"];

// Each swara as an exact ratio to Sa — five-limit just intonation, which is how
// this music is tuned by ear: every note stands in a whole-number relationship
// to the tonic and to the fifth, so the Sa-Pa drone beats against nothing, and
// the leading tones (komal Re, komal Dha, komal Ni) sit a small semitone above
// the note below them rather than an equal-tempered one. Tivra Ma is the sharp
// tritone (64/45), a step under Pa — the way it is sung.
export const RATIOS = [1, 16 / 15, 9 / 8, 6 / 5, 5 / 4, 4 / 3, 64 / 45, 3 / 2, 8 / 5, 5 / 3, 9 / 5, 15 / 8];

const pcOf = (v) => ((v % 12) + 12) % 12;

// A run written as swara names ("S r G m P d n S") where every name after the
// first that does not continue the direction crosses into the next octave. The
// aroha climbs, the avaroha descends, and what is left is the set of swaras the
// raga visits on the way up and the (usually different) set it visits on the way
// down — the single fact that gives a raga its shape.
export function parseRun(str, dir = 1) {
  const names = String(str).trim().split(/\s+/).filter(Boolean);
  const out = [];
  for (const name of names) {
    const marks = (name.match(/'/g) || []).length;
    const letter = name.replace(/[',]/g, "");
    let v = PC[letter];
    if (v === undefined) throw new Error(`raga: unknown swara "${name}"`);
    v += 12 * marks;
    if (out.length) {
      const prev = out[out.length - 1];
      if (dir > 0) { while (v <= prev) v += 12; }
      else { while (v >= prev) v -= 12; }
    }
    out.push(v);
  }
  // The run is written as it is sung, which leaves it wherever the first swara
  // happened to sit; bring it back so the upper Sa it turns on is the one an
  // octave above the tonic.
  if (dir > 0 && pcOf(out[out.length - 1]) === 0 && out[out.length - 1] !== 12) {
    const shift = 12 - out[out.length - 1];
    for (let i = 0; i < out.length; i++) out[i] += shift;
  } else if (dir < 0 && pcOf(out[0]) === 0 && out[0] !== 12) {
    const shift = 12 - out[0];
    for (let i = 0; i < out.length; i++) out[i] += shift;
  }
  return out;
}

// A pakad is a phrase, not a run: it is written in the middle octave as it is
// played, so it keeps the intervals it was written with.
export function parsePhrase(str) {
  return String(str).trim().split(/\s+/).filter(Boolean).map((name) => {
    const marks = (name.match(/'/g) || []).length;
    const letter = name.replace(/[',]/g, "");
    if (PC[letter] === undefined) throw new Error(`raga: unknown swara "${name}"`);
    return PC[letter] + 12 * marks;
  });
}

// ------------------------------------------------------------------ talas
// matras: beats in the cycle. vibhags: how they group. marks: 2 = sam,
// -2 = sam that falls on a khali (rupak), 1 = tali, -1 = khali, 0 = plain.
export const TALAS = {
  teental:  { name: "teental", matras: 16, vibhags: [4, 4, 4, 4], marks: [2, 0, 0, 0, 1, 0, 0, 0, -1, 0, 0, 0, 1, 0, 0, 0] },
  jhaptal:  { name: "jhaptal", matras: 10, vibhags: [2, 3, 2, 3], marks: [2, 0, 1, 0, 0, -1, 0, 1, 0, 0] },
  rupak:    { name: "rupak", matras: 7, vibhags: [3, 2, 2], marks: [-2, 0, 0, 1, 0, 1, 0] },
  ektal:    { name: "ektal", matras: 12, vibhags: [2, 2, 2, 2, 2, 2], marks: [2, 0, -1, 0, 1, 0, -1, 0, 1, 0, -1, 0] },
  dadra:    { name: "dadra", matras: 6, vibhags: [3, 3], marks: [2, 0, 0, -1, 0, 0] },
  keherwa:  { name: "keherwa", matras: 8, vibhags: [4, 4], marks: [2, 0, 0, 0, -1, 0, 0, 0] },
  jhoomra:  { name: "jhoomra", matras: 14, vibhags: [3, 4, 3, 4], marks: [2, 0, 0, 1, 0, 0, 0, -1, 0, 0, 1, 0, 0, 0] },
};

// laya in matras per minute. Vilambit is slow enough to ornament, drut fast
// enough for a tan; the band is where a player would actually sit.
export const LAYA = { vilambit: [44, 56], madhya: [66, 84], madhyaDrut: [92, 104] };

// ------------------------------------------------------------------ ragas
// prahar: the hours the raga belongs to (1 = first light .. 8 = before dawn).
// drone: the note the tanpura's low string is tuned to — Pa for most ragas, Ma
// where the raga has no Pa at all, tivra Ma for the one whose tension is that
// very note.
export const RAGAS = [
  {
    id: "bhairav", name: "Bhairav", prahar: [1, 8], thaat: "Bhairav", seasons: ["winter"], rasa: "first light, grave and still",
    aro: "S r G m P d N S", ava: "S N d P m G r S", vadi: "d", samvadi: "r",
    pakad: ["G m P d P", "m G r S"], drone: "P", tala: "teental", laya: "madhya",
  },
  {
    id: "ahir-bhairav", name: "Ahir Bhairav", prahar: [1], thaat: "Ahir Bhairav", rasa: "early morning, tender",
    aro: "S r G m P d n S", ava: "S n d P m G r S", vadi: "m", samvadi: "S",
    pakad: ["r G m P", "d n S' n d P"], drone: "P", tala: "teental", laya: "madhya",
  },
  {
    id: "todi", name: "Todi", prahar: [2], thaat: "Todi", rasa: "late morning, austere",
    aro: "S r g M P d N S", ava: "S N d P M g r S", vadi: "d", samvadi: "g",
    pakad: ["g r g r S", "M P d N S'"], drone: "P", tala: "ektal", laya: "vilambit",
  },
  {
    id: "bilawal", name: "Bilawal", prahar: [2], thaat: "Bilawal", rasa: "morning, open and clear",
    aro: "S R G P D N S", ava: "S N D P m G R S", vadi: "G", samvadi: "D",
    pakad: ["G R G P", "D N S' N D P"], drone: "P", tala: "teental", laya: "madhyaDrut",
  },
  {
    id: "bhimpalasi", name: "Bhimpalasi", prahar: [3], thaat: "Kafi", rasa: "afternoon, longing",
    aro: "S g m P n S", ava: "S n d P m g R S", vadi: "m", samvadi: "S",
    pakad: ["n S g m P", "m g R S"], drone: "P", tala: "teental", laya: "madhya",
  },
  {
    id: "sarang", name: "Vrindavani Sarang", prahar: [3], thaat: "Kafi", seasons: ["monsoon"], rasa: "afternoon, bright",
    aro: "S R m P N S", ava: "S N P m R S", vadi: "R", samvadi: "P",
    pakad: ["N S R m R S", "P m R S"], drone: "P", tala: "keherwa", laya: "madhya",
  },
  {
    id: "puriya-dhanashri", name: "Puriya Dhanashri", prahar: [4], thaat: "Purvi", rasa: "sunset, devotional",
    aro: "S r G M P d N S", ava: "S N d P M G r S", vadi: "P", samvadi: "r",
    pakad: ["N r G M P", "P d P M G r S"], drone: "P", tala: "teental", laya: "madhya",
  },
  {
    id: "marwa", name: "Marwa", prahar: [4], thaat: "Marwa", rasa: "sunset, unsettled",
    aro: "S r G M D N S", ava: "S N D M G r S", vadi: "r", samvadi: "D",
    pakad: ["D N r' S'", "N D M G r S"], drone: "M", tala: "teental", laya: "madhya",
  },
  {
    id: "yaman", name: "Yaman", prahar: [5], thaat: "Kalyan", rasa: "evening, expansive",
    aro: "N R G M D N S", ava: "S N D P M G R S", vadi: "G", samvadi: "N",
    pakad: ["N R G M D N S'", "D N R' S'"], drone: "P", tala: "teental", laya: "madhya",
  },
  {
    id: "bhoopali", name: "Bhoopali", prahar: [5], thaat: "Kalyan", rasa: "evening, serene",
    aro: "S R G P D S", ava: "S D P G R S", vadi: "G", samvadi: "D",
    pakad: ["G R S D S", "D P G R S"], drone: "P", tala: "teental", laya: "madhyaDrut",
  },
  {
    id: "khamaj", name: "Khamaj", prahar: [6], thaat: "Khamaj", rasa: "night, light and lyrical",
    aro: "S G m P D N S", ava: "S n D P m G R S", vadi: "G", samvadi: "N",
    pakad: ["G m P D N S'", "n D P m G"], drone: "P", tala: "teental", laya: "madhya",
  },
  {
    id: "desh", name: "Desh", prahar: [6], thaat: "Khamaj", seasons: ["monsoon"], rasa: "night, monsoon longing",
    aro: "S R m P N S", ava: "S n D P m G R S", vadi: "R", samvadi: "P",
    pakad: ["R m P N S'", "n D P m G R S"], drone: "P", tala: "rupak", laya: "madhya",
  },
  {
    id: "kedar", name: "Kedar", prahar: [6], thaat: "Kalyan", seasons: ["monsoon"], rasa: "night, devotional",
    aro: "S m M P D N S", ava: "S N D P M m R S", vadi: "m", samvadi: "S",
    pakad: ["S m m M P", "D P m M R S"], drone: "P", tala: "teental", laya: "madhya",
  },
  {
    id: "bageshri", name: "Bageshri", prahar: [7], thaat: "Kafi", rasa: "late night, quiet longing",
    aro: "S g m d n S", ava: "S n d P m g R S", vadi: "m", samvadi: "S",
    pakad: ["m d n S'", "d n S' n d m P g R S"], drone: "P", tala: "jhaptal", laya: "madhya",
  },
  {
    id: "darbari", name: "Darbari Kanada", prahar: [7], thaat: "Asavari", rasa: "late night, weighty",
    aro: "S R g m P d n S", ava: "S n d P m g R S", vadi: "R", samvadi: "P",
    pakad: ["g m P d n S'", "d n P m P g m R S"], drone: "P", tala: "teental", laya: "vilambit",
  },
  {
    id: "malkauns", name: "Malkauns", prahar: [7], thaat: "Bhairavi", seasons: ["winter"], rasa: "midnight, deep and still",
    aro: "S g m d n S", ava: "S n d m g S", vadi: "m", samvadi: "S",
    pakad: ["g m d n S'", "d n S' n d m g S"], drone: "m", tala: "jhoomra", laya: "vilambit",
  },
  {
    id: "lalit", name: "Lalit", prahar: [8], thaat: "Marwa", rasa: "before dawn, delicate",
    aro: "S r G m M D N S", ava: "S N D M m G r S", vadi: "M", samvadi: "r",
    pakad: ["N r G m M", "M D N r' S'"], drone: "m", tala: "teental", laya: "vilambit",
  },
  {
    id: "hindol", name: "Hindol", prahar: [2], thaat: "Kalyan", seasons: ["spring"], rasa: "spring morning, clear and open",
    aro: "S G M D N S", ava: "S N D M G S", vadi: "D", samvadi: "G",
    pakad: ["G M D N S'", "N D M G S"], drone: "M", tala: "teental", laya: "madhya",
  },
  {
    id: "basant", name: "Basant", prahar: [8], thaat: "Purvi", seasons: ["spring"], rasa: "spring, late night, festive",
    aro: "S G M d N S", ava: "S N d P M m G S", vadi: "S", samvadi: "P",
    pakad: ["M d N S' N d", "d P M G m G"], drone: "M", tala: "teental", laya: "madhya",
  },
  {
    id: "megh", name: "Megh", prahar: [6, 7], thaat: "Kafi", seasons: ["monsoon"], rasa: "the rains, rolling and dark",
    aro: "S m R P n S", ava: "S n P m R S", vadi: "S", samvadi: "P",
    pakad: ["m R P n S'", "n P m R S"], drone: "P", tala: "teental", laya: "madhya",
  },
  {
    id: "miyan-ki-malhar", name: "Mian ki Malhar", prahar: [6, 7], thaat: "Kafi", seasons: ["monsoon"], rasa: "the rains, night, longing",
    aro: "S R g m P N S", ava: "S N d P m g R S", vadi: "m", samvadi: "P",
    pakad: ["g m P N S'", "N d P m g R S"], drone: "P", tala: "teental", laya: "madhya",
  },
  {
    id: "bhairavi", name: "Bhairavi", prahar: [1, 2, 3, 4, 5, 6, 7, 8], thaat: "Bhairavi", rasa: "the raga that closes anything",
    aro: "S r g m P d n S", ava: "S n d P m g r S", vadi: "m", samvadi: "S",
    pakad: ["g m P d P", "m g r S"], drone: "P", tala: "dadra", laya: "madhya",
  },
];

export const PRAHAR_NAMES = ["", "first light", "morning", "midday", "afternoon", "dusk", "evening", "night", "before dawn"];

// Which of the eight three-hour periods we are in, counting from first light.
export function praharOf(date = new Date()) {
  const h = date.getHours() + date.getMinutes() / 60;
  return Math.floor((((h - 6) + 24) % 24) / 3) + 1;
}

// The other half of when a raga is heard: the season (ritu). A raga may carry a
// season — the rain ragas, the spring ones — and the ones that carry none are
// heard at any time of year, so only a raga that names the season is offered for
// it. Months are the year as the calendar has them, grouped the way the ritu are.
export const SEASONS = [
  { id: "spring", name: "spring", months: [2, 3] },
  { id: "summer", name: "high summer", months: [4, 5] },
  { id: "monsoon", name: "the rains", months: [6, 7, 8] },
  { id: "autumn", name: "autumn", months: [9, 10] },
  { id: "winter", name: "winter", months: [11, 0, 1] },
];

export function seasonOf(date = new Date()) {
  const m = date.getMonth();
  return SEASONS.find((s) => s.months.includes(m)) || SEASONS[0];
}

// Which laya a tempo sits in, for naming one the player chose by hand.
export function layaOf(bpm) {
  if (bpm < 60) return "vilambit";
  if (bpm < 90) return "madhya";
  return "madhyaDrut";
}

// What to offer, and why: everything the hour and the season point at, first. A
// raga that belongs to this prahar is the strongest suggestion; one that belongs
// to this season comes next; a raga with no hour of its own (Bhairavi) is always
// playable. `why` is what the player reads next to the name.
export function suggestRagas({ date = new Date() } = {}) {
  const prahar = praharOf(date);
  const season = seasonOf(date);
  return RAGAS.map((raga) => {
    const hour = raga.prahar.includes(prahar);
    const seasonMatch = !!(raga.seasons && raga.seasons.includes(season.id));
    const bits = [];
    // Bhairavi belongs to every prahar, so naming the one we are in would be a
    // smaller truth than saying so
    if (hour) bits.push(raga.prahar.length >= 8 ? "any hour" : PRAHAR_NAMES[prahar]);
    if (seasonMatch) bits.push(season.name);
    return {
      raga, hour, season: seasonMatch, prahar, seasonId: season.id,
      score: (hour ? 2 : 0) + (seasonMatch ? 1 : 0) + (raga.prahar.length >= 8 ? 0.25 : 0),
      why: bits.length ? bits.join(" · ") : raga.rasa,
    };
  }).sort((a, b) => b.score - a.score || a.raga.name.localeCompare(b.raga.name));
}

export function createRng(seed) {
  let a = (seed >>> 0) || 0x9e3779b9;
  return function next() {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function hashSeed(str) {
  let h = 2166136261;
  const s = String(str == null ? "" : str);
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
  return h >>> 0;
}

// The raga of the hour: the pool is whatever belongs to this prahar, and the
// seed (a chapter) decides which of them this performance uses, so a chapter
// keeps its colour while the day still moves the music on.
export function pickRaga({ seed = 0, date = new Date() } = {}) {
  const prahar = praharOf(date);
  const pool = RAGAS.filter((r) => r.prahar.includes(prahar));
  const list = pool.length ? pool : RAGAS;
  const rng = createRng(hashSeed(`raga:${prahar}:${seed}`));
  return list[Math.min(list.length - 1, Math.floor(rng() * list.length))];
}

// Swara set of a raga, as pitch classes, for checking that nothing played ever
// leaves the raga.
export function swaraSet(raga) {
  return [...new Set([...parseRun(raga.aro, 1), ...parseRun(raga.ava, -1)].map(pcOf))].sort((a, b) => a - b);
}

// ----------------------------------------------------------------- session
export const TONIC = 146.83;   // Sa, D3 — a comfortable middle for a string or a flute

// `raga` may be an id or a raga itself; a raga the player named. `bpm` is the
// one thing a listener can always ask for and has an obvious answer to, so it
// may be given outright — otherwise the raga's own laya band decides, seeded by
// the chapter so the same chapter keeps the same tempo.
export function createSession({ instrument = "tanpura", seed = 0, date = new Date(), tonic = TONIC, raga: want = null, bpm: wantBpm = null } = {}) {
  const raga = typeof want === "string"
    ? (RAGAS.find((r) => r.id === want) || pickRaga({ seed, date }))
    : (want || pickRaga({ seed, date }));
  const tala = TALAS[raga.tala] || TALAS.teental;
  const rng = createRng(hashSeed(`session:${seed}:${raga.id}:${date.toDateString()}`));
  const [lo, hi] = LAYA[raga.laya] || LAYA.madhya;
  const autoBpm = Math.round(lo + rng() * (hi - lo));
  const chosen = Number(wantBpm);
  const bpm = Number.isFinite(chosen) && chosen > 0 ? Math.round(clampRange(chosen, 30, 180)) : autoBpm;
  const matra = 60 / bpm;
  const season = seasonOf(date);
  return {
    raga, tala, bpm, autoBpm, matra, tonic, seed,
    cycle: tala.matras * matra,
    prahar: praharOf(date),
    season: season.name, seasonId: season.id,
    ragaChosen: !!want,
    bpmChosen: bpm !== autoBpm,
    // the phrase engine gets a stream of its own, per instrument, so the parts
    // of one raga do not trace the same line
    rng: createRng(hashSeed(`part:${seed}:${raga.id}:${instrument}`)),
  };
}

export function swaraFreq(session, v) {
  return session.tonic * RATIOS[pcOf(v)] * Math.pow(2, Math.floor(v / 12));
}

export function describe(session) {
  const p = PRAHAR_NAMES[session.prahar] || "";
  return `Raga ${session.raga.name} · ${p} · ${session.tala.name} · ${session.bpm}`;
}

// The note a phrase may come to rest on: Sa, the vadi, the samvadi, and — in
// ragas that lean on it — Pa.
function nyasPool(session) {
  const { raga } = session;
  const set = swaraSet(raga);
  const pool = [0, PC[raga.vadi], PC[raga.samvadi]];
  if (set.includes(PC.P) && PC.P !== PC[raga.vadi] && PC.P !== PC[raga.samvadi]) pool.push(PC.P);
  return [...new Set(pool)];
}

// ------------------------------------------------------------ phrase engine
// Ascending motion may only use the aroha's swaras and descending motion the
// avaroha's — which is exactly the rule that keeps a raga from turning into the
// chromatic scale, and what makes an omitted swara (Re in the aroha of
// Bageshri, Pa in Yaman's) come out right without being special-cased.
function navigator(session) {
  const aro = new Set(parseRun(session.raga.aro, 1).map(pcOf));
  const ava = new Set(parseRun(session.raga.ava, -1).map(pcOf));
  const all = new Set(swaraSet(session.raga));
  const build = (pcs) => {
    const out = [];
    for (let v = -30; v <= 54; v++) if (pcs.has(pcOf(v))) out.push(v);
    return out;
  };
  const u = build(aro);
  const d = build(ava);
  const set = build(all);
  return {
    up: (v) => u.find((x) => x > v) ?? v,
    down: (v) => { for (let i = d.length - 1; i >= 0; i--) if (d[i] < v) return d[i]; return v; },
    // keep a note inside the register the instrument can actually reach without
    // ever landing off the raga: the bound is the nearest swara the raga has
    snap: (v, lo, hi) => {
      if (v >= lo && v <= hi) return v;
      if (v < lo) return set.find((x) => x >= lo) ?? set[0];
      const below = set.filter((x) => x <= hi);
      return below.length ? below[below.length - 1] : set[set.length - 1];
    },
    inRegister: (v, lo, hi) => v >= lo && v <= hi,
  };
}

// The tanpura's low string: Pa for almost every raga, and where the raga has no
// Pa at all — Marwa, Malkauns, Lalit — the note the raga leans on instead.
function droneValue(raga) {
  if (raga.drone === "m") return -7;    // mandra Ma
  if (raga.drone === "M") return -6;    // mandra tivra Ma
  return -5;                            // mandra Pa
}

function clampRange(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }

// A phrase of exactly `notes` swaras: it begins on `start` and comes to rest on
// `target`. The body walks with a direction that persists (that is what makes a
// run of four or five swaras rather than a see-saw), turning now and then and
// taking the odd third; when it is far from the resting swara it heads for it,
// and when it runs out of register it turns instead of bouncing off the edge. The
// last two swaras are then put right, so the phrase always arrives on the target
// from a step away rather than wherever the walk happened to stop.
function makePhrase(nav, rng, { start, target, notes, lo, hi, turn = 0.17, skip = 0.12 }) {
  const n = Math.max(1, notes | 0);
  const t = nav.snap(target, lo, hi);
  const out = [nav.snap(start, lo, hi)];
  let dir = t >= out[0] ? 1 : -1;
  let lastTurn = 0;
  for (let i = 1; i < n; i++) {
    const cur = out[i - 1];
    // a turn only every few swaras: a line that reverses every step is a see-saw
    if (i > 1 && i - lastTurn >= 2 && rng() < turn) { dir = -dir; lastTurn = i; }
    const far = Math.abs(t - cur) > 7;
    if (far && i > 1) dir = t > cur ? 1 : -1;
    let next = dir > 0 ? nav.up(cur) : nav.down(cur);
    if (i > 1 && rng() < skip) {
      const jump = dir > 0 ? nav.up(nav.up(cur)) : nav.down(nav.down(cur));
      if (jump !== cur && nav.inRegister(jump, lo, hi)) next = jump;
    }
    if (next > hi || next < lo) {
      dir = -dir;                                   // out of register: turn, do not bounce
      next = dir > 0 ? nav.up(cur) : nav.down(cur);
    }
    out.push(nav.snap(next, lo, hi));
  }
  out[n - 1] = t;
  if (n >= 2) {
    const prev = out[n - 2];
    let approach = t > prev ? nav.down(t) : (t < prev ? nav.up(t) : t);
    if (approach === t) approach = t > prev ? nav.up(t) : nav.down(t);   // come at it from the other side
    if (approach !== t) out[n - 2] = nav.snap(approach, lo, hi);
    if (out[n - 2] === t) {
      const alt = nav.up(t) !== t ? nav.up(t) : nav.down(t);
      if (alt !== t) out[n - 2] = nav.snap(alt, lo, hi);
    }
  }
  return out;
}

// ------------------------------------------------------------------- parts
// Each part turns one tala cycle into its own events. Times are seconds from the
// cycle's sam.
const REGISTER = { sitar: [-5, 19], bells: [-12, 12], flute: [-2, 22], tanpura: [-12, 12] };

function marksDensity(session, mark) {
  if (mark === 2 || mark === -2) return 1;        // sam: always a note
  if (mark === 1 || mark === -1) return 0.85;     // tali / khali: almost always
  return session.bpm >= 90 ? 0.7 : 0.55;
}

// A long arc over the performance rather than a loop: the register climbs to the
// upper Sa, sits there, and comes back down — the shape of an alap, heard from
// far enough away.
function arc(k) {
  const rise = Math.min(1, k / 7);
  const fall = Math.min(1, Math.max(0, k - 12) / 7);
  return rise - fall;
}

function createPart(id, session) {
  const nav = navigator(session);
  const { tala, matra } = session;
  // a stream of its own per part: two instruments sharing one raga must not trace
  // the same line, and the same instrument must trace the same line every time
  const rng = createRng(hashSeed(`part:${session.seed}:${session.raga.id}:${id}`));
  const [LO, HI] = REGISTER[id] || [-5, 19];
  const nyas = nyasPool(session);
  const chikari = swaraSet(session.raga).includes(7) ? [12, 19] : [12, 12];
  let register = 0;                       // octave the phrases are centred on

  function pickNyas(level) {
    // mostly the octave the arc has reached, sometimes the one either side: the
    // long climb to the upper Sa and the fall back are the shape of an alap
    const vals = [];
    const shells = [[level - 1, 0.22], [level, 0.58], [level + 1, 0.2]];
    for (const [oct, weight] of shells) {
      for (const p of nyas) {
        const v = p + 12 * oct;
        if (nav.inRegister(v, LO, HI)) vals.push([v, weight / nyas.length]);
      }
    }
    if (!vals.length) return nav.snap(0, LO, HI);
    const total = vals.reduce((a, b) => a + b[1], 0);
    let x = rng() * total;
    for (const [v, w] of vals) { x -= w; if (x <= 0) return v; }
    return vals[vals.length - 1][0];
  }

  function rhythm() {
    const sub = session.bpm >= 90 ? 4 : (session.bpm >= 66 ? 2 : (rng() < 0.4 ? 2 : 1));
    const slots = [];
    for (let m = 0; m < tala.matras; m++) {
      const mark = tala.marks[m];
      slots.push(m * matra);
      const fill = marksDensity(session, mark);
      for (let s = 1; s < sub; s++) {
        const inside = mark === 2 || mark === -2 ? 0.9 : (mark !== 0 ? fill : 0.32);
        if (rng() < inside) slots.push(m * matra + (s * matra) / sub);
      }
    }
    // a gat breathes: thin the busiest cycles so it never turns into a machine
    const cap = Math.round(tala.matras * (session.bpm >= 90 ? 2.6 : 1.8));
    for (let guard = 0; guard < 60 && slots.length > cap; guard++) {
      slots.splice(1 + Math.floor(rng() * (slots.length - 1)), 1);
    }
    return slots;
  }

  return {
    id,
    get register() { return register; },
    // One cycle of the sitar's gat: the tala's theka gives the rhythm, the raga
    // gives the line, and every cycle starts on a resting swara so the phrase
    // has resolved by the time sam comes round (the chikari and the bass stroke
    // mark the sam and the khalis under it).
    gat(k) {
      const slots = rhythm();
      const level = Math.round(arc(k) * 10) / 10;
      register = clampRange(Math.round(level), -1, 1);
      const target = pickNyas(register);
      const cur = pickNyas(Math.max(-1, register - 1));
      // every few cycles the line is built from the raga's own pakad instead of
      // a free walk: that is what makes it recognisable as this raga
      const pakad = session.raga.pakad;
      const motif = (k % 4 === 3) ? parsePhrase(pakad[Math.floor(k / 4) % pakad.length]) : null;
      const seq = motif
        ? [nav.snap(cur, LO, HI)].concat(Array.from({ length: Math.max(0, slots.length - 1) },
          (_, i) => nav.snap((motif[i % motif.length] ?? motif[0]) + 12 * register, LO, HI)))
        : makePhrase(nav, rng, { start: cur, target, notes: slots.length, lo: LO, hi: HI });
      const events = [];
      slots.forEach((t, i) => {
        const mark = tala.marks[Math.round(t / matra) % tala.matras];
        const v = seq[i];
        const isSam = i === 0;
        // rupak's sam falls on a khali, so it is struck closed and softer
        const weight = isSam ? (mark === -2 ? 0.75 : 1) : (mark === 1 ? 0.85 : (mark < 0 ? 0.72 : 0.66));
        const note = {
          t, kind: "pluck", v,
          dur: 1.1 + rng() * 1.6,
          gain: (isSam ? 0.12 : 0.095) * weight,
          tone: 3200 + rng() * 900,
        };
        // a pull (meend) into the next note when the line steps to a neighbour
        if (i + 1 < slots.length && Math.abs((seq[i + 1] ?? v) - v) === 1 && rng() < 0.3) note.glideTo = seq[i + 1];
        events.push(note);
        if (isSam) {
          if (mark !== -2) events.push({ t, kind: "pluck", v: -12, dur: 2.6, gain: 0.115, tone: 1500 });
          events.push({ t: t + matra * 0.12, kind: "chikari", v: chikari[0], dur: 0.9, gain: 0.042, tone: 5200 });
        } else if (mark === -1) {
          events.push({ t, kind: "chikari", v: chikari[(i + k) % chikari.length], dur: 0.9, gain: 0.038, tone: 5200 });
        }
      });
      return events;
    },
    // The tanpura's four strings, in the order they are plucked: the low string
    // the raga wants under the tonic (Pa, Ma, or tivra Ma), then the two Sa
    // strings in unison, then the octave above — a steady cycle under everything,
    // slower when the laya is slow.
    tanpura(k) {
      const strings = [[droneValue(session.raga), 0.5], [0, 0.44], [0, 0.3], [12, 0.4]];
      const pulse = clampRange(1.45 * matra, 0.85, 1.4);
      const events = [];
      for (let t = 0; t < session.cycle - 1e-6; t += pulse) {
        const i = events.length % strings.length;
        const [v, g] = strings[i];
        events.push({ t, kind: "pluck", v, dur: 2.6 + g * 2, gain: g * (i === 0 ? 0.1 : 0.075), tone: 2000 + g * 900, jvari: true });
      }
      return events;
    },
    // The bells keep the tala: a heavy bell on sam, a lighter one on each tali,
    // a soft closed one on the khali, and every fourth cycle a deep bell under
    // the whole thing. Their pitches follow the raga too — sam rings Sa.
    bells(k) {
      const events = [];
      for (let m = 0; m < tala.matras; m++) {
        const mark = tala.marks[m];
        if (!mark) continue;
        const t = m * matra;
        const vadi = PC[session.raga.vadi];
        const samvadi = PC[session.raga.samvadi];
        if (mark === 2 || mark === -2) {
          events.push({ t, kind: "bell", v: 0, dur: 3, gain: mark === 2 ? 0.095 : 0.042 });
          if (k % 4 === 0) events.push({ t, kind: "bell", v: -12, dur: 6, gain: 0.058 });
        } else if (mark === 1) {
          events.push({ t, kind: "bell", v: vadi, dur: 2.4, gain: 0.062 });
        } else {
          events.push({ t, kind: "bell", v: samvadi, dur: 1.8, gain: 0.034 });
        }
      }
      return events;
    },
    // The flute sings an alap over the tala: two or three long notes a cycle,
    // sliding (meend) between neighbouring swaras, moving up the raga and back
    // down with the arc, and resting on a nyas swara at the end of each phrase.
    flute(k) {
      const level = Math.round(arc(k) * 2);
      register = clampRange(level, -1, 2);
      const notes = session.bpm < 60 ? 2 : 2 + (rng() < 0.6 ? 1 : 0);
      const target = pickNyas(register);
      const seq = makePhrase(nav, rng, {
        start: pickNyas(Math.max(-1, register - 1)),
        target, notes, lo: LO, hi: HI, turn: 0.2, skip: 0.06,
      });
      const span = session.cycle / seq.length;
      return seq.map((v, i) => {
        const dur = span * (0.85 + rng() * 0.5);
        const ev = { t: i * span, kind: "flute", v, dur, gain: 0.062 };
        if (i > 0 && Math.abs(v - seq[i - 1]) <= 2 && rng() < 0.55) ev.glideFrom = seq[i - 1];
        return ev;
      });
    },
    events(k) {
      if (id === "tanpura") return this.tanpura(k);
      if (id === "sitar") return this.gat(k);
      if (id === "bells") return this.bells(k);
      if (id === "flute") return this.flute(k);
      return [];
    },
  };
}

// One session, several parts: that is what "in combination" means here — the
// same raga, the same tala and the same tempo, with each instrument keeping its
// own line. Passing a single id gives the single instrument.
export function createParts(ids, opts = {}) {
  const list = (Array.isArray(ids) ? ids : [ids]).filter(Boolean);
  const session = createSession({ ...opts, instrument: list.join("+") });
  return { session, parts: list.map((id) => ({ id, part: createPart(id, session) })) };
}

export function createComposer(id, opts = {}) {
  const { session, parts } = createParts([id], opts);
  return { session, part: parts[0].part, cycle: session.cycle };
}

// The whole plan without the audio graph: cycles from `from` to `to`, each a
// list of events with times relative to its own sam. Used by the live scheduler
// one cycle at a time and by the tests a dozen at a time.
export function composeCycles(id, opts = {}, from = 0, to = 8) {
  const composer = createComposer(id, opts);
  const cycles = [];
  for (let k = from; k < to; k++) cycles.push({ k, sam: k * composer.cycle, events: composer.part.events(k) });
  return { session: composer.session, cycles };
}
