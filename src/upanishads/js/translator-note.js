import { h } from "./util.js";
import * as D from "./data.js";

/* ---------------------------------------------------------------------------
   "About these translations" — the note opened by the small "i" control beside
   a verse's copy control. It answers the three things a reader of the reader
   actually wonders: whose words am I reading, how do the available translators
   differ, and how far can I trust any one of them. The prose matches the policy
   stated on the Sources page (views/sources.js) — keep the two in step.
--------------------------------------------------------------------------- */

const ORDER = ["hume", "muller", "paramananda"];

const COVERAGE = {
  hume: "All thirteen texts in this dashboard — the only one of the three to cover every Upaniṣad here.",
  muller: "Twelve texts — every Upaniṣad except the Māṇḍūkya, which he did not translate.",
  paramananda: "Offered on three texts — Īśā, Kena and Kaṭha — his book's public-domain verse translations.",
};

const NOTE = {
  hume: {
    character: "Scholarly and close to the literal sense. Hume keeps the movement of the Sanskrit sentence and a consistent technical vocabulary, which makes him the most dependable of the three for following an argument, and the least smooth to read aloud.",
    authentic: "Translated from the Sanskrit by a Columbia professor of the history of religions, and still cited in the scholarly literature. Its English is a century old, and it follows a received printed text rather than the oldest surviving manuscripts.",
    use: "The default here, and the safest choice when you want to know what the Sanskrit actually says.",
  },
  muller: {
    character: "The first complete English Upaniṣads. Müller's prose is closely literal, formal and archaic — long nineteenth-century sentences, with his own scholarly asides. It is the version through which the West first read these texts, and it keeps their Vedic weight.",
    authentic: "The work of the editor of the Sacred Books of the East, and a landmark of Victorian Indology: pioneering and learned, and frankly dated. His verse divisions differ from modern ones in a few of the prose texts, so with Müller selected a slot may stand empty or be grouped slightly differently.",
    use: "Read him for the pioneer's plainness, and for the sense of the text as it first arrived in English.",
  },
  paramananda: {
    character: "Warm, devotional and uncommonly readable — the version many English readers first met these texts through. Where the others transliterate, he interprets, smoothing the Sanskrit into continuous, prayerful English.",
    authentic: "The work of a swami of the Ramakrishna Order, writing for a general audience and faithful to the Advaita reading. Because it interprets rather than translating word by word, it is the one to read for the sense of a passage, not to quote for a point of grammar.",
    use: "Read him when you want to pray with the text rather than parse it.",
  },
};

function translatorCard(key, activeKey) {
  const T = D.TRANSLATORS[key];
  const n = NOTE[key];
  const on = key === activeKey;
  return h("div", { class: "tnote-item" + (on ? " on" : "") },
    h("div", { class: "tn-top" },
      h("span", { class: "tn-name" }, T.label),
      h("span", { class: "tn-work" }, T.full + " · " + T.work + " · " + T.year),
      on ? h("span", { class: "chip gold" }, "showing here") : null,
    ),
    h("p", {}, h("b", {}, "Coverage. "), COVERAGE[key]),
    h("p", {}, h("b", {}, "Character. "), n.character),
    h("p", {}, h("b", {}, "Authenticity. "), n.authentic),
    h("p", { class: "tn-use" }, h("b", {}, "Read it. "), n.use),
  );
}

let closeNote = null;

export function openTranslatorNote(activeKey) {
  if (closeNote) closeNote();

  const scrim = h("div", { class: "tnote-scrim" });
  const panel = h("div", {
    class: "tnote-panel", role: "dialog", "aria-modal": "true", "aria-labelledby": "tnoteTitle", tabindex: "-1",
  });

  const list = h("div", { class: "tnote-list" }, ...ORDER.map((k) => translatorCard(k, activeKey)));

  panel.append(
    h("button", { class: "tnote-close", type: "button", "aria-label": "Close", onclick: () => close() }, "×"),
    h("div", { class: "eyebrow" }, "About the English"),
    h("h3", { id: "tnoteTitle" }, "Three translators, and why these three"),
    h("p", { class: "tnote-lead" },
      "Every English line in the reader is a published translation, shown whole and unedited — the translator's own words, not a paraphrase written for this site. (The summaries, theme labels and glossary elsewhere are the dashboard's own plain-language glosses; the translations are not.) Three translators are carried because between them they cover all thirteen principal Upaniṣads, and because they read so differently: a literal scholar, the Victorian pioneer, and a devotee. All three are in the public domain, so they can be shown in full and freely."),
    list,
    h("p", { class: "tnote-foot" },
      "The English was transcribed mechanically from public scans and aligned verse by verse to this dashboard's numbering, so a stray footnote or transcription slip may survive any of them."),
    h("p", { class: "tnote-foot" },
      "None of the three is a modern critical translation built from the oldest surviving manuscripts. Where the three disagree, that disagreement is usually the most instructive thing on the page: switch the version for a single verse from the pills beside it, or for the whole text from the toolbar."),
  );

  document.body.append(scrim, panel);
  const scrolls = document.documentElement.scrollHeight > (window.innerHeight || 0) + 8;
  const prevOverflow = document.body.style.overflow;
  if (scrolls) document.body.style.overflow = "hidden";
  requestAnimationFrame(() => { scrim.classList.add("open"); panel.classList.add("open"); });

  function onKey(e) { if (e.key === "Escape") close(); }
  document.addEventListener("keydown", onKey);
  scrim.addEventListener("click", () => close());
  try { panel.focus({ preventScroll: true }); } catch (e) {}

  function close() {
    document.removeEventListener("keydown", onKey);
    scrim.classList.remove("open");
    panel.classList.remove("open");
    document.body.style.overflow = prevOverflow;
    setTimeout(() => { scrim.remove(); panel.remove(); }, 260);
    closeNote = null;
  }
  closeNote = close;
}
