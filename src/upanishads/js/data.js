import { UPANISHADS, VEDAS, MAHAVAKYAS, CONCEPTS, TIMELINE } from "./data/upanishads.js";
import { srcUrl } from "./util.js";
export { UPANISHADS, VEDAS, MAHAVAKYAS, CONCEPTS, TIMELINE };

export const byId = Object.fromEntries(UPANISHADS.map((u) => [u.id, u]));
export const principalIds = UPANISHADS.map((u) => u.id);

let _verses = null;
export async function loadVerses() {
  if (!_verses) _verses = await fetch(srcUrl("src/upanishads/data/verses.json")).then((r) => r.json());
  return _verses;
}
export async function versesFor(id) {
  return (await loadVerses()).filter((v) => v.id === id);
}

const _sans = new Map();
const _texts = new Map();
const _hume = new Map();
const _muller = new Map();
export function sanskrit(id) {
  if (!_sans.has(id)) _sans.set(id, fetch(srcUrl(`src/upanishads/data/sanskrit/${id}.json`)).then((r) => (r.ok ? r.json() : null)).catch(() => null));
  return _sans.get(id);
}
export function english(id) {
  if (!_texts.has(id)) _texts.set(id, fetch(srcUrl(`src/upanishads/data/texts/${id}.json`)).then((r) => (r.ok ? r.json() : null)).catch(() => null));
  return _texts.get(id);
}
export function hume(id) {
  if (!_hume.has(id)) _hume.set(id, fetch(srcUrl(`src/upanishads/data/texts-hume/${id}.json`)).then((r) => (r.ok ? r.json() : null)).catch(() => null));
  return _hume.get(id);
}
export function muller(id) {
  if (!_muller.has(id)) _muller.set(id, fetch(srcUrl(`src/upanishads/data/texts-muller/${id}.json`)).then((r) => (r.ok ? r.json() : null)).catch(() => null));
  return _muller.get(id);
}

/* ---------------------------------------------------------------------------
   English translations. Three are carried: Swami Paramananda, "The Upanishads"
   (1919) — for the three texts with an easy public-domain verse translation
   (Isā, Kena, Katha) — Robert Ernest Hume, "The Thirteen Principal
   Upanishads" (Oxford, 1921), which covers all thirteen, and F. Max Müller,
   "Sacred Books of the East" (1879–84), which covers twelve (all but
   Māṇḍūkya).
   `hasEnglish` on an Upaniṣad means any full translation exists (always true);
   `paramananda` marks the three that also carry Paramananda; `muller` marks
   the twelve that also carry Müller (omitted for Māṇḍūkya).
--------------------------------------------------------------------------- */
export const TRANSLATORS = {
  paramananda: {
    key: "paramananda", label: "Paramananda", full: "Swami Paramananda",
    work: "The Upanishads", year: 1919,
    source: "https://www.sacred-texts.com/hin/upan/index.htm",
  },
  hume: {
    key: "hume", label: "Hume", full: "Robert Ernest Hume",
    work: "The Thirteen Principal Upanishads", year: 1921,
    source: "https://archive.org/details/thirteenprincipa00hume",
  },
  muller: {
    key: "muller", label: "Müller", full: "F. Max Müller",
    work: "Sacred Books of the East", year: 1879,
    source: "https://www.sacred-texts.com/hin/sbe15/index.htm",
  },
};

export function translatorList(u) {
  if (!u) return ["hume"];
  const list = u.paramananda ? ["paramananda", "hume"] : ["hume"];
  if (u.muller) list.push("muller");
  return list;
}

export function loadTranslation(id, key) {
  if (key === "paramananda") return english(id);
  if (key === "muller") return muller(id);
  return hume(id);
}

/* Index-aligned English for the display sections produced by buildSections():
   result[si][vi] is the translation of sections[si].verses[vi], or null where
   the translator prints nothing for that slot. */
export function englishFor(id, key, tdoc, sections) {
  if (!tdoc) return null;
  if (key === "hume" || key === "muller") {
    return sections.map((s, si) => {
      const sec = tdoc.sections && tdoc.sections[si];
      const verses = (sec && sec.verses) || [];
      return s.verses.map((_, vi) => (vi < verses.length ? verses[vi] : null));
    });
  }
  const aligned = alignEnglish(id, tdoc);
  if (!aligned) return null;
  return sections.map((s, si) => {
    const blk = aligned[si];
    return s.verses.map((v) => {
      const num = /^\d+$/.test(String(v.ref)) ? Number(v.ref) : null;
      const e = num && blk ? blk.map.get(num) : null;
      return e ? e.translation : null;
    });
  });
}

export function roman(n) {
  n = Math.max(1, Math.round(n));
  const t = [[1000, "M"], [900, "CM"], [500, "D"], [400, "CD"], [100, "C"], [90, "XC"], [50, "L"], [40, "XL"], [10, "X"], [9, "IX"], [5, "V"], [4, "IV"], [1, "I"]];
  let s = "";
  for (const [v, sym] of t) while (n >= v) { s += sym; n -= v; }
  return s;
}

function hasRef(v) { return v && v.ref != null && String(v.ref).trim() !== ""; }

function pickSections(doc) {
  return (doc.sections || []).filter((s) => s.verses.some(hasRef));
}

function labelVerses(verses, sectionScope) {
  const refs = verses.map((v) => (hasRef(v) ? String(v.ref) : null));
  const distinct = new Set(refs.filter(Boolean));
  const degenerate = distinct.size <= 1;
  return verses.map((v, i) => ({
    ref: degenerate ? String(i + 1) : String(v.ref),
    text: v.text,
  }));
}

function chunkByRefRestart(verses) {
  const out = [];
  let cur = [];
  for (const v of verses) {
    if (String(v.ref) === "1" && cur.length) { out.push(cur); cur = []; }
    cur.push(v);
  }
  if (cur.length) out.push(cur);
  return out;
}

export function buildSections(id, doc) {
  const secs = [];
  const push = (label, native, verses) => {
    if (!verses || !verses.length) return;
    secs.push({ label: label || "", native: native || "", verses: labelVerses(verses, secs.length) });
  };

  if (id === "chandogya") {
    const groups = new Map();
    for (const s of doc.sections) for (const v of s.verses) {
      if (!hasRef(v)) continue;
      const a = String(v.ref).split(".")[0];
      if (!groups.has(a)) groups.set(a, []);
      groups.get(a).push(v);
    }
    for (const [a, vs] of groups) push(`Adhyāya ${roman(+a)}`, `अध्याय ${a}`, vs);
    return secs;
  }

  if (id === "kena") {
    const names = ["प्रथमः खण्डः ।", "द्वितीयः खण्डः ।", "तृतीयः खण्डः ।", "चतुर्थः खण्डः ।"];
    pickSections(doc).forEach((s, i) => push("", names[i] || `खण्डः ${i + 1}`, s.verses));
    return secs;
  }

  if (id === "brihadaranyaka") {
    const groups = new Map();
    let cur = null;
    for (const s of doc.sections) for (const v of s.verses) {
      if (!hasRef(v)) continue;
      const a = String(v.ref).split(".")[0].trim();
      if (/^[IVXL]+$/.test(a)) cur = a;
      if (!cur) continue;
      if (!groups.has(cur)) groups.set(cur, []);
      groups.get(cur).push(v);
    }
    const keys = [...groups.keys()].sort((x, y) => fromRoman(x) - fromRoman(y));
    for (const a of keys) push(`Adhyāya ${roman(fromRoman(a))}`, `अध्याय ${fromRoman(a)}`, groups.get(a));
    return secs;
  }

  if (id === "katha") {
    const blocks = [];
    if (doc.sections[1]) blocks.push(doc.sections[1].verses);
    if (doc.sections[2]) for (const b of chunkByRefRestart(doc.sections[2].verses)) blocks.push(b);
    const titles = [
      ["प्रथमाध्याये प्रथमा वल्ली", "Adhyāya I, Vallī 1"],
      ["प्रथमाध्याये द्वितीया वल्ली", "Adhyāya I, Vallī 2"],
      ["प्रथमाध्याये तृतीया वल्ली", "Adhyāya I, Vallī 3"],
      ["द्वितीयाध्याये प्रथमा वल्ली", "Adhyāya II, Vallī 1"],
      ["द्वितीयाध्याये द्वितीया वल्ली", "Adhyāya II, Vallī 2"],
      ["द्वितीयाध्याये तृतीया वल्ली", "Adhyāya II, Vallī 3"],
    ];
    blocks.forEach((vs, i) => push(titles[i] ? titles[i][1] : `वल्ली ${i + 1}`, titles[i] ? titles[i][0] : "", vs.filter(hasRef)));
    return secs;
  }

  if (id === "taittiriya") {
    const groups = [["Śikṣā Vallī", "शीक्षावल्ली", 1, 10], ["Brahmānanda Vallī", "ब्रह्मानन्दवल्ली", 10, 19], ["Bhṛgu Vallī", "भृगुवल्ली", 19, 25]];
    for (const [en, dev, from, to] of groups) {
      const vs = [];
      for (let i = from; i < to && i < doc.sections.length; i++) for (const v of doc.sections[i].verses) if (hasRef(v)) vs.push(v);
      push(en, dev, vs);
    }
    return secs;
  }

  if (id === "mundaka") {
    const names = [
      ["प्रथममुण्डके प्रथमः खण्डः", "Muṇḍaka I, Khaṇḍa 1"],
      ["प्रथममुण्डके द्वितीयः खण्डः", "Muṇḍaka I, Khaṇḍa 2"],
      ["द्वितीयमुण्डके प्रथमः खण्डः", "Muṇḍaka II, Khaṇḍa 1"],
      ["द्वितीयमुण्डके द्वितीयः खण्डः", "Muṇḍaka II, Khaṇḍa 2"],
      ["तृतीयमुण्डके प्रथमः खण्डः", "Muṇḍaka III, Khaṇḍa 1"],
      ["तृतीयमुण्डके द्वितीयः खण्डः", "Muṇḍaka III, Khaṇḍa 2"],
    ];
    doc.sections.filter((s) => s.verses.some(hasRef)).forEach((s, i) => push(names[i] ? names[i][1] : `खण्डः ${i + 1}`, names[i] ? names[i][0] : "", s.verses));
    return secs;
  }

  return pickSections(doc).map((s, i) => ({
    label: "",
    native: s.title || `Section ${i + 1}`,
    verses: labelVerses(s.verses.filter(hasRef), i),
  }));
}

function engBlocks(id, eng) {
  if (!eng || !eng.parts) return null;
  if (id === "isha") return [eng.parts[0]];
  return eng.parts.slice(1);
}

/* A translator's verse numbering does not always line up with the Sanskrit
   source, and a blind number match is then silently wrong (not just missing).
   Two such cases among the three translated texts; both are corrected here by
   hand rather than by shifting a whole block:
   - Kena I: Paramananda prints 8 verses — he runs Sanskrit 1.3 and 1.4 together
     as his third — so his IV–VIII are Sanskrit 1.5–1.9. Matching by number put
     every translation one verse out and left 1.9 with none. His third verse is
     split at its own sentence boundary so 1.3 and 1.4 each carry their half.
   - Katha II.3: the Sanskrit source prints the closing Peace Chant as verse 19,
     while Paramananda prints it as an unnumbered "Peace Chant".
   Keyed by [id][blockIndex]; blockIndex follows the same order as the blocks
   buildSections() produces (and alignEnglish walks them identically). */
const ENG_ALIGN = {
  kena: {
    0: [
      { ref: 1, eng: 1 }, { ref: 2, eng: 2 },
      { ref: 3, eng: 3, upto: "how It can be taught." },
      { ref: 4, eng: 3, after: "how It can be taught." },
      { ref: 5, eng: 4 }, { ref: 6, eng: 5 }, { ref: 7, eng: 6 }, { ref: 8, eng: 7 }, { ref: 9, eng: 8 },
    ],
  },
  katha: { 5: [{ ref: 19, eng: "Peace Chant" }] },
};

export function alignEnglish(id, eng) {
  const blocks = engBlocks(id, eng);
  if (!blocks) return null;
  return blocks.map((b, bi) => {
    const byNum = new Map();
    for (const v of b.verses) {
      const n = String(v.n || "").trim();
      const num = /^[IVXL]+$/.test(n) ? fromRoman(n) : Number(n);
      if (num) byNum.set(num, v);
    }
    const map = new Map();
    for (const [n, v] of byNum) map.set(n, v);
    const override = ENG_ALIGN[id] && ENG_ALIGN[id][bi];
    if (override) {
      for (const o of override) {
        const src = typeof o.eng === "number" ? byNum.get(o.eng) : b.verses.find((v) => String(v.n || "").trim() === o.eng);
        if (!src) continue;
        let text = src.translation;
        if (o.upto) { const i = text.indexOf(o.upto); if (i >= 0) text = text.slice(0, i + o.upto.length); }
        else if (o.after) { const i = text.indexOf(o.after); if (i >= 0) text = text.slice(i + o.after.length); }
        map.set(o.ref, { ...src, translation: text.trim() });
      }
    }
    return { title: b.title, map };
  });
}

export function fromRoman(s) {
  const vals = { I: 1, V: 5, X: 10, L: 50, C: 100, D: 500, M: 1000 };
  let n = 0;
  for (let i = 0; i < s.length; i++) {
    const c = vals[s[i]], nx = vals[s[i + 1]];
    n += nx && c < nx ? -c : c;
  }
  return n;
}

export function upanishadsByVeda() {
  return VEDAS.map((v) => ({ ...v, items: v.ids.map((id) => byId[id]).filter(Boolean) }));
}

export const totalMantras = UPANISHADS.reduce((a, u) => a + u.mantras, 0);
