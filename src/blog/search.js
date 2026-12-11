// BM25F full-text search with field boosting, prefix matching and phrase queries.
// Fields: title, description, categories, body.

const FIELD_WEIGHTS = { title: 4.0, cats: 3.2, description: 2.2, body: 1.0 };
const FIELDS = ["title", "description", "cats", "body"];
const K1 = 1.2;
const B = 0.75;
const MAX_PREFIX_EXPANSIONS = 30;

function tokenize(text) {
  if (!text) return [];
  return String(text).toLowerCase().match(/[\p{L}\p{N}\p{M}]+/gu) || [];
}

function normalize(text) {
  if (!text) return "";
  return String(text)
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\p{M}]+/gu, " ")
    .trim();
}

function escapeHtml(str) {
  return String(str == null ? "" : str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function parseQuery(query) {
  const phrases = [];
  const rest = String(query || "").replace(/"([^"]+)"/g, (m, p) => {
    const clean = p.trim();
    if (clean) phrases.push(clean);
    return " ";
  });
  const terms = [];
  const seen = new Set();
  for (const t of tokenize(rest)) {
    if (!seen.has(t)) {
      seen.add(t);
      terms.push(t);
    }
  }
  return { phrases, terms };
}

function createSearchIndex(posts) {
  const N = posts.length || 1;
  const docs = [];
  const index = new Map();
  const vocab = new Set();

  posts.forEach((post, di) => {
    const parsed = {
      title: tokenize(post.title),
      description: tokenize(post.description),
      cats: tokenize((post.cats || []).join(" ")),
      body: tokenize(post.body),
    };
    const fieldLen = {};
    for (const f of FIELDS) {
      fieldLen[f] = parsed[f].length;
      const tf = new Map();
      for (const t of parsed[f]) tf.set(t, (tf.get(t) || 0) + 1);
      for (const [term, count] of tf) {
        let entry = index.get(term);
        if (!entry) {
          entry = { df: 0, postings: new Map() };
          index.set(term, entry);
          vocab.add(term);
        }
        let posting = entry.postings.get(di);
        if (!posting) {
          posting = {};
          entry.postings.set(di, posting);
          entry.df++;
        }
        posting[f] = count;
      }
    }
    docs.push({
      di,
      id: post.id,
      fieldLen,
      text: {
        title: normalize(post.title),
        description: normalize(post.description),
        cats: normalize((post.cats || []).join(" ")),
        body: normalize(post.body),
      },
    });
  });

  const avgLen = {};
  for (const f of FIELDS) {
    avgLen[f] = Math.max(1, docs.reduce((a, d) => a + d.fieldLen[f], 0) / N);
  }

  function expand(term) {
    if (index.has(term)) return [term];
    if (term.length < 2) return [];
    const out = [];
    for (const t of vocab) {
      if (t.startsWith(term)) {
        out.push(t);
        if (out.length >= MAX_PREFIX_EXPANSIONS) break;
      }
    }
    return out;
  }

  function bm25For(term, variants, di, tf) {
    let score = 0;
    const entry = index.get(term);
    const idf = Math.log(1 + (N - entry.df + 0.5) / (entry.df + 0.5));
    for (const f of FIELDS) {
      const c = tf[f];
      if (!c) continue;
      const dl = docs[di].fieldLen[f];
      const norm = c + K1 * (1 - B + (B * dl) / avgLen[f]);
      score += FIELD_WEIGHTS[f] * idf * ((c * (K1 + 1)) / norm);
    }
    return score * (term === variants[0] ? 1 : 0.9);
  }

  function search(query) {
    const { phrases, terms } = parseQuery(query);
    const hasQuery = terms.length > 0 || phrases.length > 0;
    if (!hasQuery) return null;

    const scores = new Map();
    const matchedTerms = new Map();
    const termDocs = new Map();

    function bump(di, amount, variant) {
      scores.set(di, (scores.get(di) || 0) + amount);
      let set = matchedTerms.get(di);
      if (!set) {
        set = new Set();
        matchedTerms.set(di, set);
      }
      set.add(variant);
    }

    terms.forEach((term) => {
      const variants = expand(term);
      const hitDocs = new Set();
      for (const variant of variants) {
        const entry = index.get(variant);
        for (const [di, tf] of entry.postings) {
          bump(di, bm25For(variant, variants, di, tf), variant);
          hitDocs.add(di);
        }
      }
      termDocs.set(term, hitDocs);
    });

    let candidates;
    if (!terms.length) {
      candidates = new Set(docs.map((d) => d.di));
    } else if (terms.length > 1) {
      const strict = new Set();
      for (const di of scores.keys()) {
        if (terms.every((t) => termDocs.get(t).has(di))) strict.add(di);
      }
      candidates = strict.size ? strict : new Set(scores.keys());
    } else {
      candidates = new Set(scores.keys());
    }

    const phraseNorms = phrases.map(normalize).filter(Boolean);
    const results = [];
    for (const di of candidates) {
      const doc = docs[di];
      let phraseBonus = 0;
      let phraseOk = true;
      for (const p of phraseNorms) {
        const inAny =
          doc.text.title.includes(p) ||
          doc.text.description.includes(p) ||
          doc.text.cats.includes(p) ||
          doc.text.body.includes(p);
        if (inAny) {
          phraseBonus += 6;
          if (doc.text.title.includes(p)) phraseBonus += 8;
        } else {
          phraseOk = false;
        }
      }
      if (phraseNorms.length && !phraseOk) continue;
      let score = (scores.get(di) || 0) + phraseBonus;
      if (N <= 1) score = 1;
      results.push({
        id: doc.id,
        score,
        terms: [...(matchedTerms.get(di) || [])],
      });
    }

    results.sort((a, b) => b.score - a.score);
    return results;
  }

  return {
    search,
    get size() {
      return N;
    },
    vocabularySize: vocab.size,
  };
}

function highlight(text, terms) {
  const safe = text == null ? "" : String(text);
  if (!terms || !terms.length) return escapeHtml(safe);
  const exact = new Set();
  const prefixes = [];
  for (const t of terms) {
    if (t.length >= 3) prefixes.push(t);
    else exact.add(t);
  }
  const parts = safe.split(/([\p{L}\p{N}\p{M}]+)/u);
  return parts
    .map((part, i) => {
      if (i % 2 === 1 && part) {
        const low = part.toLowerCase();
        const hit =
          exact.has(low) ||
          prefixes.some((p) => low.startsWith(p) && low.length - p.length <= 3);
        if (hit) return `<mark>${escapeHtml(part)}</mark>`;
      }
      return escapeHtml(part);
    })
    .join("");
}

function makeSnippet(text, terms, maxLen = 220) {
  const safe = String(text || "").replace(/\s+/g, " ").trim();
  if (!safe) return "";
  if (!terms || !terms.length) {
    return escapeHtml(safe.length > maxLen ? safe.slice(0, maxLen).replace(/\s+\S*$/, "") + "…" : safe);
  }
  const lower = safe.toLowerCase();
  let bestIdx = -1;
  let bestHits = 0;
  const probeLen = Math.min(maxLen, safe.length);
  const step = 12;
  for (let start = 0; start < safe.length; start += step) {
    const windowText = lower.slice(start, start + probeLen);
    let hits = 0;
    for (const t of terms) {
      const stem = t.length > 4 ? t.slice(0, Math.max(4, t.length - 2)) : t;
      let from = 0;
      while (true) {
        const idx = windowText.indexOf(stem, from);
        if (idx === -1) break;
        hits++;
        from = idx + stem.length;
      }
    }
    if (hits > bestHits) {
      bestHits = hits;
      bestIdx = start;
    }
  }
  if (bestIdx <= 0 || bestHits === 0) {
    const head = safe.slice(0, maxLen).replace(/\s+\S*$/, "");
    return highlight(head, terms) + (safe.length > head.length ? "…" : "");
  }
  let start = bestIdx;
  const lead = safe.lastIndexOf(" ", start);
  if (lead > 0 && start - lead < 30) start = lead + 1;
  let end = Math.min(safe.length, start + maxLen);
  const tail = safe.indexOf(" ", end);
  if (tail !== -1 && tail - end < 30) end = tail;
  const slice = safe.slice(start, end).trim();
  return (start > 0 ? "…" : "") + highlight(slice, terms) + (end < safe.length ? "…" : "");
}

window.BXSearch = { createSearchIndex, highlight, makeSnippet, escapeHtml, tokenize, normalize };
