# Raseshwari Devi Ji — official-site rebuild

Perchance SPA clone of https://www.raseshwarideviji.org/ (Braj Gopika Seva Mission).
Hash-routed (`#/about`, `#/events`, …), responsive, no build step.

## Files
- `main.pjs` — `$meta` + `site` contact info + `embeds` (the 6 tool URLs, read by the page via `root.embeds`).
- `index.html` — the whole site: CSS, nav, all page templates, hash router, lazy iframes, footer.

## Routes (hash-routed SPA)
`#/katha-upanishad` is the SEO pillar page for "katha / katho upanishad": Nachiketa and Death, six sections, six key verses in plain English, the chariot image, the good vs the pleasant, Q&A + FAQPage/Article JSON-LD, dynamic title/meta via `setSEO()`. Interlinked from `#/upanishads`, nav dropdown, footer Study, and `<noscript>` fallback.
`#/upanishads` hub: cinematic hero (src/images/upanishads-hero.jpg) + stats → etymology hook → "what each thing is" overview → four great sayings banner → "Meet the thirteen" card grid (`upanCard()`: photos where available, colored name-plates otherwise) → five stories → three reading paths → interactive Vedic map → timeline → studies → Database. State in `vedSel`, paint in `paintVedMap()` (re-run on `#vedMapBox` after each render; `vedPickVeda`/`vedPickUp` on window for inline onclick).

## The 6 embeds (NOT rebuilt — iframed)
| Route | Iframe |
|---|---|
| `#/blog-explorer` | `deviji-blogposts` |
| `#/satsang-sangrah` | `deviji-yt-dashboard` |
| `#/upanishads-database` | `upanishads-database` |
| `#/calendar`, `#/panchang` | `calender-deviji-final` |
| `#/study-dashboard` | `study-dashboard` |
| `#/upasana-bhawan` | GitHub Pages `upasana-sadhana-hall-bhawan` (+ subpage cards) |

Embeds use `https://null.perchance.org/<name>` (the only host built for framing).
If a generator is renamed, update `main.pjs → embeds`.

## Design language (from `scratch/message-attachments/Raseshwari_Devi_Ji_Reimagined.tar.gz`)
Reimagined-style tokens: cream `#FFF8EE` / paper `#FFFCF6`, saffron `#E67E22`, gold `#FFC85A`,
ink `#1F1A14`, teal `#1E6B6B`, night `#140D06`. Fonts: **Fraunces** display + **Public Sans** body
(Google Fonts import at top of `<style>`). Signature effects: ken-burns dark heroes with gold
kicker rule + `.gold-text` shimmer headings + `.pillars` (Bhakti/Vedanta/Seva) + falling-gold
`.dots` particles + `.cue` scroll button; floating dark pill nav; 28px cards with lift-on-hover;
night `.quote`/`.mv` panels with gold glow; teal `.news` panel; scroll `.reveal` (painted by
`paintDots()` + `paintReveal()` on every render). Artwork in `src/images/re-*.webp`
(hero = golden temple + peacock feather, manuscript + diya, meditation hall, courtyard shrine).

## Content sources
Copy distilled from the live Wix pages (Nov 2026 fetch, see `scratch/extract*.txt`
in the build session): home, about, childhood, preaching, foundation, guruji,
philosophy, events, library, upanishads, connect + RSS `blog-feed.xml`.
Images hotlink the site's own `static.wixstatic.com` CDN (stable); blog cards link
out to the original articles. `src/` holds no large assets by design.
