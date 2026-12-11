import { h } from "../util.js";
import * as D from "../data.js";
import { go, state } from "../state.js";

/* ---------------------------------------------------------------------------
   "A note from the author" — the transparent provenance page. Everything the
   dashboard silently decides (which Sanskrit e-text, which translator, which
   numbering, which dates) is stated here, together with the alternatives that
   were NOT taken, so a reader can judge and verify for themselves.
   The credit data below names the printed edition each Devanagari text
   follows. Every edition listed is a public-domain scan of an old Indian
   press edition, freely readable at the Internet Archive link given.
--------------------------------------------------------------------------- */

const EDITIONS = [
  { id: "isha", ed: "Ānandāśrama Sanskrit Series, vol. 62", yr: "early 1900s", url: "https://archive.org/details/isakenakathaprasnamundakamandukyarangaramanujaharinarayanapteanandashram62ramanuja_855_L" },
  { id: "kena", ed: "Ānandāśrama Sanskrit Series, vol. 62", yr: "early 1900s", url: "https://archive.org/details/isakenakathaprasnamundakamandukyarangaramanujaharinarayanapteanandashram62ramanuja_855_L" },
  { id: "katha", ed: "Ānandāśrama Sanskrit Series, vol. 62", yr: "early 1900s", url: "https://archive.org/details/isakenakathaprasnamundakamandukyarangaramanujaharinarayanapteanandashram62ramanuja_855_L" },
  { id: "prashna", ed: "Ānandāśrama Sanskrit Series, vol. 62", yr: "early 1900s", url: "https://archive.org/details/isakenakathaprasnamundakamandukyarangaramanujaharinarayanapteanandashram62ramanuja_855_L" },
  { id: "mandukya", ed: "Ānandāśrama Sanskrit Series, vol. 62", yr: "early 1900s", url: "https://archive.org/details/isakenakathaprasnamundakamandukyarangaramanujaharinarayanapteanandashram62ramanuja_855_L" },
  { id: "mundaka", ed: "Ānandāśrama Sanskrit Series, no. 9", yr: "1898", url: "https://archive.org/details/AeQF_mundaka-upanishad-1898-series-no.-9-anand-ashram-sanskrit-series" },
  { id: "taittiriya", ed: "Ānandāśrama Sanskrit Series — Sureshvara's vārtika", yr: "1889", url: "https://archive.org/details/gOtp_taitiriya-upanishad-bhashya-vartika-by-sureshvara-acharya-1889-anand-ashram-press" },
  { id: "aitareya", ed: "Aitareya Upaniṣad with bhāṣya, Naval Kishor Press", yr: "1921", url: "https://archive.org/details/fWuS_aitareya-upanishad-with-bhasha-tika-trans.-by-yamuna-shankar-nagar-1921-bad-bind" },
  { id: "chandogya", ed: "Jībānanda Vidyāsāgara (ed.), Chāndogya Upaniṣad", yr: "1873", url: "https://archive.org/details/dli.bengal.10689.7863" },
  { id: "brihadaranyaka", ed: "Ānandāśrama Granthāvalī, no. 15", yr: "1902", url: "https://archive.org/details/kBYk_brihad-aranyak-upanishad-1902-series-no.-15-anand-ashram-granthavali" },
  { id: "svetasvatara", ed: "Tulasī Rām, Śvetāśvatara Upaniṣad (Ārya Samāj)", yr: "1902", url: "https://archive.org/details/svetasvatara-upanishad-sanskrit-hindi-vyakhya-tulasi-ram-1902-arya-samaj" },
  { id: "kaushitaki", ed: "Srisa Chandra Vāsū (Vidyārnava), Kauṣītaki Upaniṣad", yr: "1925", url: "https://archive.org/details/dli.ernet.242025" },
  { id: "maitrayani", ed: "E. B. Cowell, Maitrāyaṇī Upaniṣad, Bibliotheca Indica", yr: "1870", url: "https://archive.org/details/india.history.resource.71706" },
];

const WORD = ["no", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve", "thirteen"];
const word = (n) => WORD[n] || String(n);

/* Guard against the editions list drifting from the Upaniṣad list — the failure
   mode is silent (a text renders with no attribution at all). */
(function checkCredits() {
  const missing = D.UPANISHADS.filter((u) => !EDITIONS.some((c) => c.id === u.id)).map((u) => u.id);
  const extra = EDITIONS.filter((c) => !D.byId[c.id]).map((c) => c.id);
  if (missing.length || extra.length) console.warn("[sources] editions list out of sync with UPANISHADS", { missing, extra });
})();

function P(...kids) { return h("p", { class: "muted" }, ...kids); }
function B(title, hint, ...kids) {
  return h("section", { class: "section" },
    h("div", { class: "section-head" }, h("h2", {}, title), hint ? h("span", { class: "hint" }, hint) : null),
    ...kids);
}
function Option(name, tag, label, body) {
  return h("div", { class: "card" },
    h("div", { style: { display: "flex", alignItems: "baseline", gap: "10px", flexWrap: "wrap" } },
      h("span", { style: { fontWeight: 600 } }, name),
      label ? h("span", { class: "chip " + (tag || "") }, label) : null),
    h("div", { class: "muted small", style: { marginTop: "7px", lineHeight: "1.6" } }, body));
}

export function renderSources() {
  const credits = h("div", { class: "grid cols-3" },
    ...EDITIONS.map((c) => {
      const u = D.byId[c.id];
      return h("div", {
        class: "card" + (u ? " link" : ""), style: { padding: "14px 16px" },
        onclick: u ? () => go("read/" + c.id) : null, title: u ? "Open in reader" : "",
      },
        h("div", { style: { display: "flex", alignItems: "baseline", gap: "8px", flexWrap: "wrap" } },
          h("span", { class: "dev", style: { color: "var(--gold)" } }, u ? u.dev : c.id),
          h("span", { style: { fontWeight: 600 } }, u ? u.name : c.id)),
        h("div", { class: "muted small", style: { marginTop: "6px", lineHeight: "1.55" } },
          c.ed + (c.yr ? " · " + c.yr : ""),
          c.url ? h("span", {}, h("br"), h("a", { href: c.url, target: "_blank", rel: "noopener", onclick: (e) => e.stopPropagation() }, "Public-domain scan ↗")) : null),
      );
    }));

  return h("div", { class: "view" },

    h("section", { class: "section" },
      h("div", { class: "section-head" }, h("h2", {}, "Sources & method"), h("span", { class: "hint" }, "a note from the author")),
      P("A dashboard like this one quietly makes a hundred choices — which edition of the Sanskrit, which translator, which numbering, which dates — and a reader has a right to know what those choices were. So this page sets them out plainly: what I used, why I used it, what I did not use, and the points on which any honest edition can be argued with."),
      P("None of it replaces a printed edition and a living teacher. But where the dashboard can be checked, it should be checkable — so each choice below says what it can be checked against."),
    ),

    B("The Sanskrit text", "what you are reading in the reader",
      P("Every line of Devanagari in this dashboard follows the received printed text of public-domain editions of the Upaniṣads — chiefly the Ānandāśrama Sanskrit Series and other nineteenth- and early twentieth-century Indian press editions. The precise edition behind each text is named at the foot of this page, with a link to a free scan of it. Only such public-domain text is reproduced here; nothing from any later edition is copied into the dashboard."),
      h("div", { style: { marginTop: "14px" } },
        Option("Public-domain printed editions", "gold", "used here", "The standard received text as printed in old Indian editions, all long in the public domain and freely readable. They are a received text rather than a critical edition built from manuscripts, so they occasionally preserve a source's own choices of accent and word-division. Where a reading matters to you, it is worth checking against a manuscript-based edition."),
      ),
    ),

    B("The English translations", "three translators",
      P("Every one of the thirteen Upaniṣads here carries a complete, published English translation in the reader. Most carry two to choose between — Hume and Müller — and on ", h("strong", {}, "Īśā, Kena and Kaṭha"), " there are three, adding Paramananda. Where there is a choice, the reader's toolbar shows a small ", h("strong", {}, "version switch"), " naming the translator — pick one and the whole text re-renders in that version; your choice is remembered for next time."),
      h("div", { class: "grid cols-3", style: { marginTop: "14px" } },
        Option("Robert Ernest Hume · The Thirteen Principal Upanishads (1921)", "gold", "all thirteen texts", "Scholarly and close to the literal sense, and the only public-domain translation to cover all thirteen principal Upaniṣads in one volume — so every text here carries it. Its diction is a century old, and it predates the manuscript-based critical editions."),
        Option("F. Max Müller · Sacred Books of the East (1879–84)", "teal", "twelve texts (not Māṇḍūkya)", "The first complete English Upaniṣads — the volumes through which the West came to know these texts, and still the most literal and Vedic in movement. An archaic, nineteenth-century prose that is given to long sentences and to Müller's own scholarly asides; he translated all the principal Upaniṣads except the Māṇḍūkya."),
        Option("Swami Paramananda · The Upanishads (1919)", "lotus", "also offered on Īśā, Kena, Kaṭha", "Faithful, warm and uncommonly readable — the version many English readers first met these texts through. Devotional and interpretive rather than literal, which is much of why it reads so well."),
      ),
      P("All three translations are long in the public domain. The English texts were transcribed mechanically — Hume's from the Internet Archive scan of the 1921 Oxford edition, and Müller's and Paramananda's from the public-domain e-texts at sacred-texts.com — and aligned verse by verse to this dashboard's numbering. A stray footnote or OCR slip may survive any of them, so where a reading matters, check the printed edition."),
      P("The honest limit of all three: none is a modern critical translation built from the oldest surviving manuscripts. Müller (Sacred Books of the East, 1879–84) is the oldest and most archaic — closely literal, and foundational for English readers of the Upaniṣads — but he leaves the Māṇḍūkya aside, and his verse numbering and division differ from this dashboard's in a few of the prose texts, so with Müller selected a small number of slots may stand empty or be grouped slightly differently. Each of the three is a period translation — faithful in its own way, and dated in its own way — so read them for the Sanskrit as it was understood when they were made, and where a reading matters, take the Devanagari itself to a printed edition and compare."),
      h("div", { class: "card", style: { marginTop: "18px" } },
        h("div", { class: "eyebrow" }, "In the curated verses · key verses"),
        h("p", { class: "muted", style: { marginTop: "8px", marginBottom: 0 } }, "The English on the " + (state.verses.length ? state.verses.length : "curated") + " key verses — and in the summaries, theme labels and concept glossary — is a plain modern rendering ", h("em", {}, "prepared for this dashboard"), ", not a quotation from any named translator. It aims at the sense rather than the literal word-order, so it reads smoothly but should not be cited as a scholarly translation. Where a verse matters to you, take the Devanagari above it to a published translation and compare."),
      ),
    ),

    B("IAST transliteration", "mechanical, not quoted",
      P("The roman (IAST) line is generated at runtime from the Devanagari by the Sanscript library, not copied from an edition. That keeps it perfectly consistent across the whole dashboard, but it also means its word-divisions and compound-splits simply follow the Devanagari they were generated from — a scholarly transliteration may join or separate them differently."),
    ),

    B("Verse numbering", "the point most likely to differ from your book",
      P("Each verse is cited as ", h("strong", {}, "text chapter.verse"), " — for Kaṭha, adhyāya.vallī.verse; for Bṛhadāraṇyaka, adhyāya.brāhmaṇa.verse; and so on. These labels were individually checked against the printed texts, and a few were corrected in that process."),
      P("But numbering is a ", h("em", {}, "convention, not a fact"), ". Editors divide and count the same text differently, so a verse numbered 5.8 here may be 6.8 in another book, and a passage printed as one verse elsewhere may be two here. One example I can point to precisely: Maitrāyaṇī 5.8 and 4.15 in this dashboard are the same passages that Müller and Deussen number 6.8 and 5.1. Where sources diverge, I followed the text the reader is actually displaying, so that the label matches what is on screen. If you are comparing with a printed book, expect the numbers to drift — compare the verse, not the number."),
    ),

    B("Dates and the timeline", "approximate by nature",
      P("The dating is given as Early, Middle or Late with approximate spans, following the broad modern scholarly consensus: the great prose Upaniṣads (Bṛhadāraṇyaka, Chāndogya, Taittirīya, Aitareya) earliest, around 700–500 BCE; the verse Upaniṣads (Kaṭha, Praśna, Muṇḍaka, Māṇḍūkya) a little later; Śvetāśvatara and Maitrāyaṇī later still, already showing the influence of Sāṃkhya and Yoga. The traditional ordering is different again, and no date is secure."),
      P("These texts were composed and re-composed orally for centuries before anyone wrote them down, so every date is a convenience. Read the timeline as a map of a conversation, not a birth certificate."),
    ),

    B("Mahāvākyas, concepts and summaries", "editorial, not scripture",
      P("The ", h("strong", {}, "four mahāvākyas"), " are a later Advaita convention, drawn from the four Vedas and used to teach the identity of Self and Brahman; traditions differ on exactly which sentences qualify. This dashboard lists " + word(D.MAHAVAKYAS.length) + " statements of the same kind and labels each with its source, so you can see which are the classical four and which are added in their spirit."),
      P("The ", h("strong", {}, "summaries, theme labels and concept glossary"), " are my own plain-language glosses, written to explain rather than to decree. They are the most interpretive thing on the site — useful as a handrail, not as authority."),
    ),

    B("Credits", "the editions behind the Sanskrit text",
      P("The Devanagari follows the received printed text of the public-domain editions below — one card per Upaniṣad, " + word(EDITIONS.length) + " in all. Each card names its edition and links a free scan of it, and clicking the card opens that text in the reader. "),
      credits,
      h("p", { class: "muted small", style: { marginTop: "16px" } },
        "Translations: Swami Paramananda (1919), Robert Ernest Hume (1921) and F. Max Müller (1879–84), all long in the public domain. The Sanskrit text follows the printed editions named above. The dashboard's own renderings, summaries and notes © their author."),
    ),

    B("Corrections welcome", "the honest ending",
      P("If you find a reading, a number or a translation you believe is wrong, that is not an embarrassment — it is the point of a text being public. Please check it against the source named above and write through the website; corrections are folded back into the next revision."),
    ),
  );
}
