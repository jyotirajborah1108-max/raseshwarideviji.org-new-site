const TAG_RE = /bhajan|kirtan/i;
const SONG_RE = /(bhajan|kirtan|maharas|\bgeet\b|\bsong\b|भजन|कीर्तन|महारास|(?<![\u0900-\u097F])गीत(?![\u0900-\u097F]))/i;
const TALK_RE = /(\?|\bwhat\b|\bwhy\b|\bhow\b|\bwhich\b|\bwhen\b|\bwhere\b|importance|benefits|discourse|\btalk\b|pravachan|satsang|question|क्यों|क्या|कैसे|कौन|कब|कहाँ|कहां|महत्व|जरूरी|आवश्यक|बारे में|का फल|के फल|प्रवचन|सत्संग|प्रश्न)/i;

export const KIND_WORDS = {
  discourse: { en: "discourse", hi: "प्रवचन" },
  bhajan: { en: "bhajan", hi: "भजन" },
};

export function isBhajan(video) {
  const tags = (video && video.tags) || [];
  for (const tg of tags) if (TAG_RE.test(String(tg))) return true;
  const title = (video && video.title) || "";
  if (!SONG_RE.test(title)) return false;
  if (TALK_RE.test(title)) return false;
  return true;
}

export function videoKind(video) {
  return isBhajan(video) ? "bhajan" : "discourse";
}

export function kindWord(kind, lang) {
  const w = KIND_WORDS[kind];
  if (!w) return "";
  return lang === "hi" ? w.hi : w.en;
}
