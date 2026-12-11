export const THEME_META = {
  leela: { en: "Krishna's stories", hi: "कृष्ण लीला", emoji: "🪈" },
  ramayan: { en: "Ramayan", hi: "रामायण", emoji: "🏹" },
  bhajan: { en: "Bhajan & kirtan", hi: "भजन-कीर्तन", emoji: "🎵" },
  festival: { en: "Festivals", hi: "त्योहार", emoji: "🪔" },
  bhakti: { en: "Devotion", hi: "भक्ति", emoji: "❤️" },
  guru: { en: "The Guru", hi: "गुरु", emoji: "🙏" },
  sadhana: { en: "Daily practice", hi: "साधना", emoji: "📿" },
  mind: { en: "Mind & roopdhyan", hi: "मन और रूपध्यान", emoji: "🧘" },
  life: { en: "Life & living", hi: "जीवन", emoji: "🌱" },
  karma: { en: "Karma", hi: "कर्म", emoji: "⚖️" },
  soul: { en: "Soul & death", hi: "आत्मा", emoji: "🕊️" },
  gita: { en: "Gita & Bhagwat", hi: "गीता-भागवत", emoji: "📖" },
  vedanta: { en: "Upanishads", hi: "उपनिषद्", emoji: "🕉️" },
  qa: { en: "Questions", hi: "प्रश्नोत्तर", emoji: "❓" },
  promo: { en: "Promo", hi: "प्रचार", emoji: "📣" },
  other: { en: "Other", hi: "अन्य", emoji: "•" },
};

export const LEVEL_LABEL = {
  1: { en: "A story or a song", hi: "कहानी या भजन" },
  2: { en: "Simple teaching", hi: "सरल शिक्षा" },
  3: { en: "A full discourse", hi: "पूरा प्रवचन" },
  4: { en: "Deeper study", hi: "गहन अध्ययन" },
  5: { en: "Subtle philosophy", hi: "सूक्ष्म दर्शन" },
};

export const STAGE_ICON = { kids: "🧒", adults: "🧑" };

export const TRACKS = [
  {
    id: "kids-basic",
    who: "kids",
    depth: "basic",
    name: { en: "Children — First steps", hi: "बालक — पहला कदम" },
    tagline: { en: "Stories, songs and good habits, told simply.", hi: "कहानियाँ, भजन और अच्छी आदतें — सरल भाषा में।" },
    steps: [
      { id: "kb1", title: { en: "Stories of baby Krishna", hi: "बाल कृष्ण की कहानियाँ" }, blurb: { en: "Yashoda's little Kanha — his mischief and his sweetness.", hi: "यशोदा के नन्हे कन्हैया — उनकी मस्ती और मिठास।" }, themes: ["leela"], levels: [1], aud: ["k"], target: 1, maxDur: 1500 },
      { id: "kb2", title: { en: "Stories of Ram", hi: "राम की कहानियाँ" }, blurb: { en: "Ram, Sita and Hanuman — bravery with kindness.", hi: "राम, सीता और हनुमान — वीरता के साथ दया।" }, themes: ["ramayan"], levels: [1, 2], aud: ["k"], target: 1, maxDur: 1500 },
      { id: "kb3", title: { en: "Songs to sing along", hi: "साथ में गाने वाले भजन" }, blurb: { en: "Simple bhajans with God's names, easy to sing.", hi: "भगवान के नामों वाले सरल भजन, जो गाए जा सकें।" }, themes: ["bhajan"], levels: [1], aud: ["k"], target: 1, maxDur: 1200 },
      { id: "kb4", title: { en: "Our festivals", hi: "हमारे त्योहार" }, blurb: { en: "Janmashtami, Holi, Diwali — what we celebrate and why.", hi: "जन्माष्टमी, होली, दिवाली — क्या और क्यों मनाते हैं।" }, themes: ["festival"], levels: [1, 2], aud: ["k"], target: 1, maxDur: 1500 },
      { id: "kb5", title: { en: "Being good", hi: "अच्छे बनना" }, blurb: { en: "Honesty, respect, gratitude — small lessons for every day.", hi: "सच्चाई, आदर, कृतज्ञता — हर दिन के छोटे पाठ।" }, themes: ["life"], levels: [1, 2], aud: ["k"], target: 1, maxDur: 1500 },
      { id: "kb6", title: { en: "God loves me", hi: "भगवान मुझसे प्यार करते हैं" }, blurb: { en: "God is our own — near, kind and always listening.", hi: "भगवान अपने हैं — पास, दयालु और सदा सुनने वाले।" }, themes: ["bhakti"], levels: [1, 2], aud: ["k"], target: 1, maxDur: 1500 },
    ],
  },
  {
    id: "kids-advanced",
    who: "kids",
    depth: "advanced",
    name: { en: "Children — Going deeper", hi: "बालक — आगे की यात्रा" },
    tagline: { en: "The lessons inside the stories, and the first steps of practice.", hi: "कहानियों के भीतर के पाठ, और साधना के पहले कदम।" },
    steps: [
      { id: "ka1", title: { en: "What Krishna's stories teach us", hi: "कृष्ण की लीलाओं से क्या सीखें" }, blurb: { en: "Reading the leelas for their meaning, not only the fun.", hi: "लीलाओं को केवल मज़ा नहीं, अर्थ के लिए पढ़ना।" }, themes: ["leela"], levels: [2], aud: ["k", "y"], target: 2, maxDur: 1800 },
      { id: "ka2", title: { en: "Ideals from the Ramayan", hi: "रामायण के आदर्श" }, blurb: { en: "Promise-keeping, service and courage under difficulty.", hi: "वचन-पालन, सेवा और कठिनाई में साहस।" }, themes: ["ramayan"], levels: [2, 3], aud: ["k", "y"], target: 2 },
      { id: "ka3", title: { en: "Bhajan and kirtan", hi: "भजन और कीर्तन" }, blurb: { en: "Singing as a way of remembering God.", hi: "गाना — भगवान को याद करने का एक ढंग।" }, themes: ["bhajan"], levels: [2], aud: ["k", "y"], target: 2, maxDur: 1800 },
      { id: "ka4", title: { en: "Why we celebrate", hi: "हम क्यों मनाते हैं" }, blurb: { en: "The story and the meaning behind each festival.", hi: "हर त्योहार की कहानी और उसका अर्थ।" }, themes: ["festival"], levels: [2, 3], aud: ["k", "y"], target: 2 },
      { id: "ka5", title: { en: "Growing up well", hi: "अच्छे से बड़े होना" }, blurb: { en: "Friends, study, anger, fear — answers for young life.", hi: "मित्र, पढ़ाई, क्रोध, भय — युवा जीवन के उत्तर।" }, themes: ["life"], levels: [2, 3], aud: ["k", "y"], target: 2 },
      { id: "ka6", title: { en: "A little meditation", hi: "थोड़ा ध्यान" }, blurb: { en: "Sitting still, seeing God's form within.", hi: "शांत बैठना, भीतर भगवान का रूप देखना।" }, themes: ["mind"], levels: [1, 2, 3], aud: ["k", "y"], target: 2 },
      { id: "ka7", title: { en: "Where is God?", hi: "भगवान कहाँ हैं?" }, blurb: { en: "Doubts young minds ask, answered gently.", hi: "युवा मन के प्रश्न, कोमलता से उत्तरित।" }, themes: ["bhakti", "qa"], levels: [2, 3], aud: ["k", "y"], target: 2 },
    ],
  },
  {
    id: "adults-basic",
    who: "adults",
    depth: "basic",
    name: { en: "Adults — Foundations", hi: "प्रौढ़ — आधार" },
    tagline: { en: "Begin at the beginning: why we listen, and how to practise.", hi: "आरंभ से शुरू: क्यों सुनें, और साधना कैसे करें।" },
    steps: [
      { id: "ab1", title: { en: "Why satsang?", hi: "सत्संग क्यों?" }, blurb: { en: "What we come for, and what a satsang actually gives.", hi: "हम किसलिए आते हैं, और सत्संग वास्तव में क्या देता है।" }, themes: ["bhakti"], levels: [1, 2], aud: ["a"], target: 2 },
      { id: "ab2", title: { en: "Who is God, and where is He?", hi: "भगवान कौन, और कहाँ हैं?" }, blurb: { en: "God as our own — not far away, but nearer than the breath.", hi: "भगवान अपने — दूर नहीं, श्वास से भी निकट।" }, themes: ["leela", "bhakti"], levels: [1, 2], aud: ["a"], target: 2 },
      { id: "ab3", title: { en: "The Guru and surrender", hi: "गुरु और समर्पण" }, blurb: { en: "Why a living master matters, and what surrender means.", hi: "जीवित गुरु क्यों आवश्यक है, और समर्पण का अर्थ।" }, themes: ["guru"], levels: [1, 2], aud: ["a"], target: 2 },
      { id: "ab4", title: { en: "A practice for every day", hi: "हर दिन की साधना" }, blurb: { en: "Japa, pooja, discipline — small and steady, not grand.", hi: "जप, पूजा, अनुशासन — थोड़ा और नियमित, बड़ा नहीं।" }, themes: ["sadhana"], levels: [1, 2], aud: ["a"], target: 2 },
      { id: "ab5", title: { en: "The mind and roopdhyan", hi: "मन और रूपध्यान" }, blurb: { en: "Taming the wandering mind and giving it God's form.", hi: "भटकते मन को वश में करना, उसे भगवान का रूप देना।" }, themes: ["mind"], levels: [1, 2], aud: ["a"], target: 2 },
      { id: "ab6", title: { en: "Living well", hi: "अच्छा जीवन" }, blurb: { en: "Family, work, anger, fear and happiness in daily life.", hi: "परिवार, काम, क्रोध, भय और सुख — रोज़ के जीवन में।" }, themes: ["life"], levels: [2, 3], aud: ["a"], target: 3 },
      { id: "ab7", title: { en: "Karma and destiny", hi: "कर्म और भाग्य" }, blurb: { en: "Why things happen, and what our own hands can change.", hi: "क्यों होता है, और हमारे हाथ क्या बदल सकते हैं।" }, themes: ["karma"], levels: [2, 3], aud: ["a"], target: 3 },
      { id: "ab8", title: { en: "Singing the names", hi: "नाम का गान" }, blurb: { en: "Bhajan and kirtan as the easiest door to devotion.", hi: "भजन-कीर्तन — भक्ति का सबसे सरल द्वार।" }, themes: ["bhajan"], levels: [1, 2], aud: ["a"], target: 2 },
    ],
  },
  {
    id: "adults-advanced",
    who: "adults",
    depth: "advanced",
    name: { en: "Adults — The deeper study", hi: "प्रौढ़ — गहन अध्ययन" },
    tagline: { en: "Scripture, metaphysics and the subtler turns of practice.", hi: "शास्त्र, दर्शन और साधना के सूक्ष्म मोड़।" },
    steps: [
      { id: "aa1", title: { en: "Knowledge and devotion", hi: "ज्ञान और भक्ति" }, blurb: { en: "What knowledge can do, and what only love can do.", hi: "ज्ञान क्या कर सकता है, और केवल प्रेम क्या।" }, themes: ["gita", "vedanta"], levels: [3], aud: ["a"], target: 3 },
      { id: "aa2", title: { en: "The Upanishads: who am I?", hi: "उपनिषद्: मैं कौन हूँ?" }, blurb: { en: "The seers' question turned on your own self.", hi: "ऋषियों का प्रश्न — अपने ही स्वरूप पर।" }, themes: ["vedanta", "soul"], levels: [3, 4], aud: ["a"], target: 4 },
      { id: "aa3", title: { en: "Maya and the three gunas", hi: "माया और तीन गुण" }, blurb: { en: "How the world binds, and the textures of the mind.", hi: "संसार कैसे बाँधता है, और मन के गुण।" }, themes: ["vedanta"], levels: [4, 5], aud: ["a"], target: 4 },
      { id: "aa4", title: { en: "The soul and death", hi: "आत्मा और मृत्यु" }, blurb: { en: "What dies, what never dies, and what that means for grief.", hi: "क्या मरता है, क्या कभी नहीं — और शोक का अर्थ।" }, themes: ["soul"], levels: [3, 4], aud: ["a"], target: 4 },
      { id: "aa5", title: { en: "The secret of karma", hi: "कर्म का रहस्य" }, blurb: { en: "Action, motive, fruit — and the way out of the cycle.", hi: "कर्म, भाव, फल — और चक्र से निकलने का मार्ग।" }, themes: ["karma"], levels: [3, 4], aud: ["a"], target: 4 },
      { id: "aa6", title: { en: "Depths of devotion", hi: "भक्ति की गहराई" }, blurb: { en: "The kinds of bhakti, and the taste of the highest love.", hi: "भक्ति के प्रकार, और परम प्रेम का रस।" }, themes: ["bhakti"], levels: [3, 4], aud: ["a"], target: 4 },
      { id: "aa7", title: { en: "The Guru's grace", hi: "गुरु-कृपा" }, blurb: { en: "Grace, surrender and the end of doing it alone.", hi: "कृपा, समर्पण, और अकेले प्रयास का अंत।" }, themes: ["guru"], levels: [3, 4], aud: ["a"], target: 4 },
      { id: "aa8", title: { en: "Going deeper in meditation", hi: "ध्यान की गहराई" }, blurb: { en: "Roopdhyan, concentration and the still mind.", hi: "रूपध्यान, एकाग्रता और शांत मन।" }, themes: ["mind"], levels: [3, 4], aud: ["a"], target: 4 },
      { id: "aa9", title: { en: "The Gita and the goal of life", hi: "गीता और जीवन का लक्ष्य" }, blurb: { en: "Where all of it is going, and what is worth wanting.", hi: "यह सब कहाँ जाता है, और क्या पाने योग्य है।" }, themes: ["gita", "soul", "vedanta"], levels: [4, 5], aud: ["a"], target: 5 },
    ],
  },
];

export function trackById(id) {
  return TRACKS.find((t) => t.id === id) || TRACKS[0];
}

export function themeLabel(theme, lang) {
  const m = THEME_META[theme] || THEME_META.other;
  return (lang === "hi" ? m.hi : m.en) || m.en;
}

export function levelLabel(level, lang) {
  const m = LEVEL_LABEL[level] || LEVEL_LABEL[3];
  return lang === "hi" ? m.hi : m.en;
}

function yearOf(video) {
  const d = video && video.date ? String(video.date) : "";
  const y = parseInt(d.slice(0, 4), 10);
  return Number.isFinite(y) ? y : 0;
}

function scoreVideo(video, entry, step, years) {
  const views = Math.log10(1 + (video.views || 0));
  const fit = Math.max(0, 3 - Math.abs((entry.l || 3) - (step.target || 3)));
  const y = yearOf(video);
  const recency = years.max > years.min ? (y - years.min) / (years.max - years.min) : 0.5;
  const short = step.who === "kids" && video.dur ? Math.max(0, 1 - video.dur / 2400) : 0;
  const kid = step.who === "kids" ? (entry.a.indexOf("k") >= 0 ? 0.9 : 0) : 0;
  return views * 1.6 + fit * 1.15 + recency * 0.9 + short * 0.6 + kid;
}

export function pathVideos(step, videos, kbFor) {
  const candidates = [];
  for (const v of videos) {
    const e = kbFor(v.id);
    if (!e) continue;
    if (step.themes.indexOf(e.t) < 0) continue;
    if (step.levels.indexOf(e.l) < 0) continue;
    if (step.aud && step.aud.length && !step.aud.some((c) => e.a.indexOf(c) >= 0)) continue;
    if (step.maxDur && v.dur && v.dur > step.maxDur) continue;
    candidates.push({ video: v, entry: e });
  }
  return candidates;
}

export function buildTrack(trackId, videos, kbFor) {
  const track = trackById(trackId);
  const years = { min: 9999, max: 0 };
  for (const v of videos) {
    const y = yearOf(v);
    if (!y) continue;
    if (y < years.min) years.min = y;
    if (y > years.max) years.max = y;
  }
  if (years.min > years.max) {
    years.min = 0;
    years.max = 0;
  }
  const steps = track.steps.map((step, i) => {
    const spec = Object.assign({}, step, { who: track.who });
    const cand = pathVideos(spec, videos, kbFor);
    cand.sort((a, b) => {
      const d = (a.entry.l || 3) - (b.entry.l || 3);
      if (d) return d;
      return scoreVideo(b.video, b.entry, spec, years) - scoreVideo(a.video, a.entry, spec, years);
    });
    const cap = step.cap || 6;
    return {
      id: step.id,
      index: i + 1,
      total: track.steps.length,
      title: step.title,
      blurb: step.blurb,
      themes: step.themes,
      target: step.target || 3,
      matchCount: cand.length,
      items: cand.slice(0, cap),
      all: cand,
      cap,
    };
  });
  return { track, steps };
}

export function loadProgress() {
  try {
    const rec = localStorage.getItem("rdj_path_progress");
    if (!rec) return {};
    const obj = JSON.parse(rec);
    return obj && typeof obj === "object" ? obj : {};
  } catch (e) {
    return {};
  }
}

export function saveProgress(progress) {
  try {
    localStorage.setItem("rdj_path_progress", JSON.stringify(progress));
  } catch (e) {}
}

export function toggleStepDone(progress, trackId, stepId) {
  const next = Object.assign({}, progress);
  const done = next[trackId] ? next[trackId].slice() : [];
  const i = done.indexOf(stepId);
  if (i >= 0) done.splice(i, 1);
  else done.push(stepId);
  next[trackId] = done;
  return next;
}

export function trackProgress(progress, track) {
  const done = progress[track.id] || [];
  const steps = track.steps || [];
  let count = 0;
  for (const s of steps) if (done.indexOf(s.id) >= 0) count++;
  return { done: count, total: steps.length, pct: steps.length ? Math.round((count / steps.length) * 100) : 0 };
}

export function currentStepIndex(progress, track) {
  const done = progress[track.id] || [];
  const steps = track.steps || [];
  for (let i = 0; i < steps.length; i++) if (done.indexOf(steps[i].id) < 0) return i;
  return Math.max(0, steps.length - 1);
}
