import { UPANISHADS } from "./upanishads.js";

/* ---------------------------------------------------------------------------
   Transcription slips in the English translations.

   The English text in the reader is transcribed mechanically from public scans
   of the printed books (see Sources). OCR is imperfect: where a scan is
   damaged, a stray footnote has slipped into a sentence, or a transliterated
   Sanskrit word has been mangled, the machinery carries the fault faithfully
   into the reader. Rather than silently "correct" a published translation, each
   such place is flagged in the reader with a note beneath the English: what the
   scan prints, what it should almost certainly read, and the Sanskrit behind it.

   Detection is by substring: a note is shown wherever the displayed English
   contains one of the `found` strings below. Every string here was checked to
   occur exactly once across the three English translations (except `implace`,
   which is a two-verse refrain), so a match is never a false positive. To add a
   slip, append an entry — nothing else needs touching. `reading`/`dev` are the
   corrected word (Devanagari may be null); `fix` is the corrected English
   phrase; `why` is the one-line scholarly justification.

   Two kinds of fault, two different treatments:

   - Machine noise is REMOVED from the shipped JSON — page markers, rule-lines
     of underscores, stray braces, a footnote table that has landed in a verse
     slot, and the like. None of it is translation text, so it is deleted
     outright rather than flagged.
   - Anything that IS translation-page text but damaged is KEPT and flagged
     here — a mangled transliteration (a-njnma, ynjyante, …), a word the scan
     swallowed, or a footnote the scanner printed into a sentence. It is never
     silently "corrected". Before adding one, look the word up (a second scan or
     a printed edition is the best witness) so the `reading`/`fix` can be given
     with confidence.
--------------------------------------------------------------------------- */

const U = Object.fromEntries(UPANISHADS.map((u) => [u.id, u]));

export const SLIPS = [
  {
    id: "katha", ref: "16", found: "srhka",
    reading: "sṛṅkā", dev: "सृङ्का", gloss: "a garland, a chain",
    fix: "This multifold garland (sṛṅkā), too, accept.",
    why: "Hume keeps the Sanskrit word in transliteration here. Müller renders it 'many-coloured chain' and Paramananda 'a garland of many colours', so only the spelling is in doubt, not the sense.",
  },
  {
    id: "katha", ref: "5", found: "a-njnma",
    reading: "a-vijñāna", dev: "अविज्ञान", gloss: "without understanding, lacking insight",
    fix: "He who has not understanding (a-vijñāna)…",
    why: "A second scan of the same page prints 'a-vijnana'. The word is the privative a- + vijñāna, 'knowledge, discernment' — it is not connected with birth (that would be a-ja / a-jāta); the verse's own next line, 'whose mind is not constantly held firm', confirms the sense.",
  },
  {
    id: "svetasvatara", ref: "10", found: "Gkxi",
    reading: "God", dev: null, gloss: "the supreme Lord (deva / īśvara)",
    fix: "…immanent supreme God of the universe.",
    why: "A cleaner scan of the same verse prints 'God'; the OCR has taken the 'o' for 'k' and the 'd' for 'x'. The Sanskrit is the one kindly, immanent supreme Lord.",
  },
  {
    id: "svetasvatara", ref: "10", found: "nniyerse",
    reading: "universe", dev: null, gloss: "the whole created order",
    fix: "…supreme God of the universe.",
    why: "The same clean scan prints 'universe' — 'un' has been misread as 'nn'. The phrase is 'the immanent supreme God of the universe'.",
  },
  {
    id: "brihadaranyaka", ref: "VI.iv.21–22", found: "implace",
    reading: "implant", dev: null, gloss: "place within, engender",
    fix: "Let the Twin Gods implant thy germ.",
    why: "This formula closes both verses. The Sanskrit आ-दधाताम् means 'may they deposit', and 'implace' is an archaic spelling of 'implant' that stands in every scan of this printing, so it reads oddly but is not an OCR error.",
  },
  {
    id: "brihadaranyaka", ref: "VI.v.2", found: "Sankf iti",
    reading: "Sāṅkṛti", dev: "साङ्कृति", gloss: "the teacher Sāṅkṛti (Sankriti)",
    fix: "the son of Sāṅkṛti",
    why: "This verse of the teacher-lineage prints the name correctly a few words later as 'Sankriti'; the OCR has transposed its letters in the first occurrence.",
  },
  {
    id: "brihadaranyaka", ref: "VI.v.2", found: "Ahimbayani",
    reading: "Ālambāyanī", dev: "आलम्बायनी", gloss: "the teacher Ālambāyanī (Alambayani)",
    fix: "from the son of Ālambāyanī",
    why: "The line's next words give the correct form 'Alambayani', and Müller's parallel reads 'Alambayaniputra'; the OCR has read the 'l' as 'hi'.",
  },
  {
    id: "brihadaranyaka", ref: "II.vi.2", found: "jrom",
    reading: "from", dev: null, gloss: null,
    fix: "Kaundinya from Śāṇḍilya",
    why: "A better scan of the same lineage-line prints 'Kaundinya from Sandilya'; the 'f' of 'from' has been read as 'j'.",
  },
  {
    id: "brihadaranyaka", ref: "II.iv.4", found: "priyd",
    reading: "priya", dev: "प्रिया", gloss: "'dear'",
    fix: "dear (priya) as you are to us",
    why: "Hume prints the Sanskrit parenthetically; the verse's प्रिया gives 'priya', and the clause that follows it — 'dear is what you say' — fixes the meaning.",
  },
  {
    id: "brihadaranyaka", ref: "V.ii.2", found: "dattd",
    reading: "datta", dev: "दत्त", gloss: "'give!'",
    fix: "You said to us, 'Give (datta).'",
    why: "The Sanskrit दत्त (datta), from √dā, 'to give'; the scan's final 'd' is an OCR slip for the final ā.",
  },
  {
    id: "chandogya", ref: "2.23.3", found: "bhfir",
    reading: "bhūr", dev: "भूः", gloss: "the first of the three 'great utterances' — bhūr, bhuvaḥ, svaḥ",
    fix: "issued forth these syllables: bhūr, bhuvaḥ, svaḥ.",
    why: "The b, h and ū have run together into 'bhfir'; the two syllables that follow in the same line, 'bhuvaḥ, svar', make the reading certain.",
  },
  {
    id: "chandogya", ref: "7.1.2", found: "brahma-vidyd",
    reading: "brahma-vidyā", dev: "ब्रह्मविद्या", gloss: "the knowledge of Brahman",
    fix: "the Science of Sacred Knowledge (brahma-vidyā)",
    why: "The list runs … deva-vidyā, brahma-vidyā, bhūta-vidyā …; the final ā has been read as y, and a stray y follows it.",
  },
  {
    id: "chandogya", ref: "7.9.1", found: "LitenUy",
    reading: null, dev: null, gloss: null,
    fix: "even though he might live, yet verily becomes non-seer",
    why: "Hume's own footnote — 'Literally \"nights.\"' — has been printed into the middle of the sentence here. The translation itself reads simply 'even though he might live'; the footnote belongs in the margin.",
  },
  {
    id: "chandogya", ref: "7.14.1", found: "dsd",
    reading: "āśā", dev: "आशा", gloss: "hope",
    fix: "Hope (āśā), assuredly, is more than Memory.",
    why: "The verse's Sanskrit आशा; the OCR has read the two ā's as d's.",
  },
  {
    id: "chandogya", ref: "7.25.1", found: "Pigo",
    reading: "Ego", dev: "अहंकार", gloss: "the 'I-maker' (ahaṃkāra)",
    fix: "the instruction with regard to the Ego (ahaṃkāra-deśa)",
    why: "The parallel clause '(ātma-deśa)' in the same passage, and Müller's 'the Infinite as the I', show the word is 'Ego'; the OCR has read the E as P.",
  },
  {
    id: "chandogya", ref: "7.25.1", found: "ahathkara-deia",
    reading: "ahaṃkāra-deśa", dev: "अहंकारदेश", gloss: "the sphere of the ego",
    fix: "this Ego (ahaṃkāra-deśa)",
    why: "The same phrase is spelled correctly earlier in the verse; the OCR has rendered the anusvāra ṃ as 'th' and the ś as 'i'.",
  },
  {
    id: "chandogya", ref: "8.13.1", found: "krtalman",
    reading: "kṛtātman", dev: "कृतात्मन्", gloss: "a perfected soul, one whose self is made",
    fix: "I, a perfected soul (kṛtātman), pass into the uncreated Brahma-world",
    why: "kṛta + ātman, literally 'made-self'; the scan has lost the difference between r and t and dropped the ā.",
  },
  {
    id: "taittiriya", ref: "1", found: "satn-vid",
    reading: "sam-vid", dev: "संविद्", gloss: "sympathy, fellow-feeling",
    fix: "One should give with sympathy (sam-vid).",
    why: "A better scan of the same line prints 'with sympathy (sam-vid)'; Hume is glossing the Sanskrit sam-vid, 'agreement, sympathy'.",
  },
  {
    id: "taittiriya", ref: "1", found: "sprnute",
    reading: "spṛṇute", dev: "स्पृणुते", gloss: "saves, protects (√spṛ)",
    fix: "He who knows this, saves (spṛṇute) himself…",
    why: "The Sanskrit स्पृणुते, from the root spṛ, 'to save or protect'.",
  },
  {
    id: "taittiriya", ref: "1", found: "atma-natn)",
    reading: "ātmanam", dev: "आत्मानम्", gloss: "'himself'",
    fix: "saves (spṛṇute) himself (ātmanam) from these [thoughts]",
    why: "The closing bracket of a parenthetical Sanskrit gloss has been displaced; the word is ātmanam, 'himself'.",
  },
  {
    id: "prashna", ref: "3.6", found: "Ita departure",
    reading: "Its departure", dev: null, gloss: null,
    fix: "Its departure",
    why: "Hume's subdivision letter '[d]' is his own, not the text's; the two words are 'Its departure' — the OCR has read the s as a.",
  },
  {
    id: "prashna", ref: "3.7", found: "ooemio",
    reading: "cosmic", dev: null, gloss: null,
    fix: "Its cosmic and personal relations",
    why: "A better scan prints 'Its cosmic and personal relations'; the OCR has mangled 'cosmic' past recognition.",
  },
  {
    id: "prashna", ref: "3.7", found: "relationB",
    reading: "relations", dev: null, gloss: null,
    fix: "Its cosmic and personal relations",
    why: "The plural 'relations'; the scan's final 'B' is an OCR slip for 's'.",
  },
  {
    id: "prashna", ref: "3.7", found: "punyd",
    reading: "puṇya", dev: "पुण्य", gloss: "'good works, merit'",
    fix: "in consequence of good [work] (puṇya)",
    why: "The verse's Sanskrit पुण्य; the final a has been read as d.",
  },
  {
    id: "kaushitaki", ref: "7", found: "ynjyante",
    reading: "yujyante", dev: "युज्यन्ते", gloss: "'are united'",
    fix: "all beings are united (yujyante) for his supremacy",
    why: "A better scan of the same line prints 'are united (yujyante)'; the Sanskrit युज्यन्ते is from √yuj, 'to join'.",
  },
  {
    id: "kaushitaki", ref: "7", found: "saviskaroti",
    reading: "saṃskaroti", dev: "संस्करोति", gloss: "prepares, consecrates (√saṃskṛ)",
    fix: "the Adhvaryu priest prepares (saṃskaroti) this soul",
    why: "Hume is glossing the Sanskrit saṃskaroti, 'he prepares (the offering)'; the scan has run the anusvāra and the sibilant together.",
  },
  {
    id: "kaushitaki", ref: "7", found: "sou!",
    reading: "soul", dev: null, gloss: "the self (ātman)",
    fix: "the Adhvaryu priest prepares (saṃskaroti) this soul (atman)",
    why: "The scan's exclamation-mark is a misread 'l': the word is 'soul', as the parenthetical '(atman)' that follows it confirms.",
  },
  {
    id: "kaushitaki", ref: "1", found: "‘acquisitions.’",
    reading: null, dev: null, gloss: null,
    fix: "thus indeed was Kaushitaki wont to say.",
    why: "A fragment of Hume's footnote — '…if the word meant, summarily, \"acquisitions.\"' — has been printed into the middle of the sentence.",
  },
  {
    id: "chandogya", ref: "5.3.5", found: "raj any a band hit",
    reading: "rājanya-bandhu", dev: "राजन्यबन्धु", gloss: "a kinsman of the princely (rājanya) class",
    fix: "a fellow of the princely class (rājanya-bandhu) has asked me",
    why: "The word is rājanya-bandhu, 'a kinsman of the warrior class' — exactly how Hume renders it just before the parenthesis; the scan has shattered the token into single syllables.",
  },
  {
    id: "maitrayani", ref: "5", found: "ksetra-jna -jha",
    reading: "kṣetrajña", dev: "क्षेत्रज्ञ", gloss: "the knower of the field (of the body)",
    fix: "the spirit (kṣetrajña, 'knower-of-the-body')",
    why: "The word is kṣetrajña, 'knower of the field', which is the very gloss Hume gives in the same bracket ('knower-of-the-body'); the scan has split and doubled it.",
  },
  {
    id: "maitrayani", ref: "23", found: "of?n",
    reading: "Oṁ", dev: "ॐ", gloss: "the syllable Om",
    fix: "That god, known by the name of Oṁ",
    why: "The line just before names the syllable Om ('The sound-Brahma is the syllable Om'); the printed scan reads '0?n', an Om whose letters the OCR could not resolve.",
  },
  {
    id: "maitrayani", ref: "6", found: "hidden away secret who consists mind",
    reading: null, dev: null, gloss: null,
    fix: "‘He, verily, having divided himself fivefold, is hidden away in secret — He who consists of mind, whose body is life (prana), whose form is light, whose conception is truth, whose soul is space.’",
    why: "A run of connective words has dropped out of the scan ('is … in secret — He who … of mind, whose body is life …'), and Hume's footnote-word 'Deictically' has been printed into the end of the verse. The fuller phrasing is given by another scan of the same page.",
  },
  {
    id: "mundaka", ref: "1", found: "the tion of all knowledge",
    reading: "the foundation of all knowledge", dev: null, gloss: null,
    fix: "He told the knowledge of Brahma, the foundation of all knowledge",
    why: "The word is 'foundation'; the scan broke it across a line as 'founda- tion', and the first half has dropped out, leaving only 'tion'.",
  },
  {
    id: "prashna", ref: "2.2", found: "(band)",
    reading: "bāṇa", dev: "बाण", gloss: "literally 'arrow, reed'; here the body or person upheld",
    fix: "We uphold and support this trunk (bāṇa)!",
    why: "The verse's Sanskrit reads 'vayam etad bāṇam avaṣṭabhya vidhārayāmaḥ' — bāṇa, 'this (reed/body)'. Both scans garble the transliteration to 'band'.",
  },
  {
    id: "katha", ref: "8", found: "s Traditionally interpreted as Prakriti, Nature.",
    reading: null, dev: null, gloss: null,
    fix: "This, verily, is That!",
    why: "Hume's own footnote on the word 'That' has been printed into the end of the verse; the verse itself stops at 'This, verily, is That!'.",
  },
  {
    id: "kena", ref: "9", found: "the Com. interprets jyeye. Max Muller and Deussen would emend ajyeye, ‘unconquerable.’",
    reading: null, dev: null, gloss: null,
    fix: "he becomes established in the most excellent, endless, heavenly world — yea, he becomes established!",
    why: "Hume's footnote on the transliteration has been printed into the verse; the verse itself ends at 'yea, he becomes established!'.",
  },
];

export function slipsIn(text) {
  if (!text) return [];
  const out = [], seen = new Set();
  for (const s of SLIPS) {
    if (seen.has(s.found)) continue;
    if (text.indexOf(s.found) >= 0) { seen.add(s.found); out.push(s); }
  }
  return out;
}

export function slipLabel(s) {
  const u = U[s.id];
  return (u ? u.name : s.id) + " " + s.ref;
}

export function slipSearchUrl(s) {
  return "https://duckduckgo.com/?q=" + encodeURIComponent((s.reading || s.found) + " upanishad");
}
