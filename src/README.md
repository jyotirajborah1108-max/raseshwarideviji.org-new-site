# Raseshwari Devi Ji — official-site rebuild (v2 world-class pass)

Perchance SPA clone of https://www.raseshwarideviji.org/ (Braj Gopika Seva Mission).
Clean URLs on the live domain (`/about`, `/blog-explorer?q=…`), hash fallback (`#/about`) inside Perchance/file previews. Responsive, no build step.

## Files
- `main.pjs` — `$meta` (title, description, tags, social `image`) + `site` contact info + `lockedFromChapter = 11` (Study free-preview cutoff). No plugin imports, no embeds.
- `index.html` — the whole site: CSS, nav, all page templates, dual-mode router (`render()` + `bootRoute()` for direct-load; clean paths live, hash in previews), footer. No iframes — every dashboard is native.
- `src/images/` — local artwork (`re-*.webp` heroes, `logo.png`, blog cards, `social-share.jpg` social card).

## Routes (clean URLs on live domain, hash fallback in previews)

Routing contract (`window.__HASHMODE`, `window.__routePath()`, `window.__goRoute(h)` in index.html/dist):
- Live domain (any non-Perchance host, e.g. raseshwarideviji.com): `__HASHMODE === false`. Address bar shows `/blogs`, `/blog-explorer?q=krishna`, `/upanishads-database/isha`. Link clicks on `href="#/…"` are intercepted → `pushState` + render; `popstate` re-renders. Blog filter state lives in `location.search` (`syncUrl`/`readUrl`); share links are always clean (`shareUrl()` → `origin + /blog-explorer?…`). Upanishads sub-nav goes through `window.__goRoute` (`src/upanishads/js/state.js`). Canonical + `og:url` + JSON-LD breadcrumb home are absolute clean URLs (`location.origin + path`, home = `/`).
- Perchance preview / `file:` / `blob:` (or `sessionStorage __ROUTE_MODE=hash`, the `clean` value forces the other way for testing): classic `#/…` hash routing, unchanged. `.htaccess` is irrelevant there.
- Legacy `#/…` URLs on the live domain self-migrate: `__routePath()` replaces them with the clean equivalent once (old shares/bookmarks keep working).
- Requires repo root = web root (Apache `mod_rewrite` fallback in root `.htaccess`: non-file/non-dir → `dist/index.html`; `<base href="/">` keeps `src/…` assets resolving). Crawlers get per-route titles/descriptions (no prerender).

## Visual design rules (expert restraint pass, 2026-12-11)
- Motion: only the slow hero kenburns + scroll-reveal + skeleton shimmer animate. No falling dots, bobbing pills, button shine sweeps, or shimmering headlines — perpetual motion is what read as childish.
- Light, not glow: soft neutral shadows (`0 18px 44px rgba(20,13,6,.28)` hero/quote, `0 10px 24px` buttons, `0 4px 14px` cards); zero `0 0 Npx` neon glows. Card hover is a 3px lift, not a leap.
- One accent family: gold for eyebrows/rules/markers, solid maroon/saffron CTAs. No pink/rose gradients, no rainbow stripes, no flower dingbats in section headers.
- Radius system: 20px large surfaces (hero, cards, quote, page-hero, prose, news, wideimg), 18px stats, 12–14px small boxes, 999px pills/buttons. Newsletter is a quiet paper card, not a third dark/teal band.
- Kept character: cinematic hero photo + veil, Fraunces italic serif accents, kicker eyebrows, cream/paper surfaces, dark footer. Restraint applies to effects, not warmth.
`#/katha-upanishad` is the SEO pillar page for "katha / katho upanishad": Nachiketa and Death, six sections, six key verses in plain English, the chariot image, the good vs the pleasant, Q&A + FAQPage/Article JSON-LD, dynamic title/meta via `setSEO()`. Interlinked from `#/upanishads`, nav dropdown, footer Study, and `<noscript>` fallback.
`#/upanishads` hub: cinematic hero (src/images/upanishads-hero.jpg) + stats → etymology hook → "what each thing is" overview → four great sayings banner → "Meet the thirteen" card grid (`upanCard()`: photos where available, colored name-plates otherwise) → five stories → three reading paths → interactive Vedic map → timeline → studies → Database. State in `vedSel`, paint in `paintVedMap()` (re-run on `#vedMapBox` after each render; `vedPickVeda`/`vedPickUp` on window for inline onclick).

## All dashboards are native — zero iframes (v12)
| Route | Implementation |
|---|---|
| `#/blog-explorer` | native: `blogHTML()` + `blogEnsure()` in index.html, data in `src/blog/` |
| `#/satsang-sangrah` | native: `src/satsang/js/{kind,learning,lib,shell}.js` + `sats.css`, data in `src/satsang/data/` (957 videos, 958 knowledge entries, 81 playlists, formats map) |
| `#/upanishads-database` | native: `src/upanishads/` (13 texts × 3 translations, key verses, sayings, concepts, timeline) |
| `#/calendar`, `#/panchang` | native: `calHTML()` + `calEnsure()` in index.html |
| `#/study-dashboard` | native Study section in index.html + `src/study/data/book.json` + `src/study/book.pdf` |
| `#/upasana-bhawan` | native page in index.html (`src/images/upasana*`) |

Old embed machinery (`E`/`EMBT`/`embedPage()`/`mountEmbeds()`, main.pjs `embeds`) is deleted. The only iframe left anywhere is the YouTube-nocookie player inside the Satsang detail view.

## Blog Explorer restyle (site-matched UI)
- Rewrote `src/blog/blog.css` from the old orange/Marcellus/Inter look (whose scoping transform had produced broken selectors like `.card-.card-title` and dead dark-mode rules) into the site design language: cream/paper, Fraunces titles, maroon + gold accents, proper `.card-body` padding, maroon badges, site-style reader modal.
- Removed the dead light/dark toggle (button + font loader + guarded JS; site is light-only), moved reader modal/scrim/toast inside `#blogRoot` so the scoped CSS actually applies. Verified: 12 cards, BM25 search (25 hits), category filter, grid/list toggle, reader modal with full text; desktop + 390px mobile (0 overflow).
- Note: the snapshot helper cannot capture the open fixed-position modal (hangs) — modal verified via computed styles + content instead.

## Hostinger / standalone hosting (`dist/`, `.htaccess`)
- `index.html` is a Perchance body-fragment (no doctype/head/charset). Served raw by a static host, browsers fall back to Latin-1 and every non-ASCII character breaks (`mā`→`mÄ`, `ṛ`→`rÃ`, `↗`→`ât'`, Devanagari/❁ garbled) — plus quirks mode, no viewport/title. The Perchance preview is unaffected (platform supplies the document shell).
- Fix: `dist/index.html` is a build of the same sources as a complete standalone document (doctype at byte 0, `<meta charset="utf-8">`, viewport, title/SEO, `<base href="/">`, Google Fonts, combined styles, body, `window.root` shim with `lockedFromChapter = 11` + site contacts, then the original scripts in order; canonical URLs use `location.origin` instead of perchance.org). Zero `[...]` engine templates and zero `evaluateItem`/`{import}` remain; all asset refs are relative `src/...` / `./src/...`.
- Rebuild: the builder lives in the agent session (reads `index.html`, splits links/styles/body/scripts, string-replaces the canonical line, syntax-checks each classic script with `new Function`, writes `dist/index.html`). Re-run it after any `index.html` change; `src/` edits need no rebuild (loaded live at runtime). Per-file check: doctype first, charset < 1024 bytes, `window.__DIST__` shim present.
- Deployment (repo root = Hostinger web root): root `.htaccess` sets `AddDefaultCharset UTF-8` and `DirectoryIndex dist/index.html index.html`, plus a `mod_rewrite` SPA fallback (any path that is not a real file/dir → `dist/index.html`), so `/` serves the standalone doc, `/src/...` assets resolve, and clean URLs (`/blogs`, `/upanishads-database/isha`, `/blog-explorer?q=..`) load on direct visit/refresh. If `.htaccess`/DirectoryIndex is ignored, set the domain's index file to `dist/index.html` manually.
- `shareLink()` in `src/upanishads/js/util.js` is origin-aware: `__DIST__` → real origin, Perchance → top-level generator URL.

## Design language (from `scratch/message-attachments/Raseshwari_Devi_Ji_Reimagined.tar.gz`)
Reimagined-style tokens: cream `#FFF8EE` / paper `#FFFCF6`, saffron `#E67E22`, gold `#FFC85A`,
ink `#1F1A14`, teal `#1E6B6B`, night `#140D06`. Fonts: **Fraunces** display + **Public Sans** body
(Google Fonts `<link>` + preconnect before `<style>`; hero image preloaded). Signature effects: ken-burns dark heroes with gold
kicker rule + `.gold-text` shimmer headings + `.pillars` (Bhakti/Vedanta/Seva) + falling-gold
`.dots` particles + `.cue` scroll button; floating dark pill nav; 28px cards with lift-on-hover;
night `.quote`/`.mv` panels with gold glow; teal `.news` panel; scroll `.reveal` (painted by
`paintDots()` + `paintReveal()` on every render). Artwork in `src/images/re-*.webp`
(hero = golden temple + peacock feather, manuscript + diya, meditation hall, courtyard shrine).

## v12 static-site rebuild: all AI removed, all dashboards native (verified end-to-end + shots)
- Option (c): static content only, no AI anywhere. `generateText`/`generateImage`/`kv` plugin imports are gone from main.pjs; no `generateText`/`generateImage`/`root.kv` calls remain in index.html or `src/` (only data-provenance strings and historical notes mention them). No chat, guide, flashcards, quiz, audio/video overviews, Ask Maa, or summaries anywhere.
- What each dashboard keeps: readers, BM25 search (site search + Study + Satsang synonyms), browser speechSynthesis Listen/TTS, PDF page view, local raga/instrumental playback, localStorage persistence (`st_*`, `rdj_*` keys). Direct-load race fixed by `bootRoute()` (render runs before section scripts — boot ensures CSS/data on load as well as hashchange).
- Verified this pass: all 11 routes render with 0 iframes on library views; Study home/search/locks/reader (26 sections, 13 locked markers, ch11 lock card, free-chapter `.st-body`); Satsang 48 cards, 207-result synonym search, detail iframe + 8 related, 81 playlists; Blog 12 cards; Upanishads 6 tabs; console has only expected offline live-sync fetch warnings; desktop + mobile (390×844, 0 overflow) screenshots in `scratch/shots/final-*`.

## v11 Study rebuilt native — no more "booting the real app" (AI version, superseded by v12)
- The ported dashboard shell is gone (`src/study/app/*`, app.css/html, passphrase/words deleted; old mount/scrub machinery removed; `E.study`/EMBT + main.pjs `study` embed refs removed). What remains: `src/study/data/book.json`, `src/study/book.pdf`, `src/study/lib/{raga,instruments}.js` (pure music-theory/synth engines, no UI).
- Study was first-class site UI (own `<style>` + `<script>`, site tokens/classes): home (ask box, instant BM25 search, chapter grid, progress, timeline card), reader (text blocks, epigraph, prev/next, A±, studied, Text/Page toggle with pdf.js canvas pages), Chat, Guide, Learn, Listen, Video (all AI — removed in v12). v12 keeps: home (static arc-of-book list, instant BM25 search, chapter grid, studied progress), reader (text blocks incl. epigraph, prev/next, A±, studied toggle, Text/Page toggle with pdf.js canvas pages, Listen TTS bar).
- Locks 11+ preserved everywhere incl. search/retrieval (`lockedFromChapter = 11` in main.pjs); v12 stores progress in localStorage (`st_*` keys). No per-chapter AI artefacts remain.
- Fixed along the way: direct-load race (main render runs before study script — one hashchange re-dispatch), TTS bar staying visible after natural finish, duplicate TITLES/DESCS edit.
- v11 verified (AI version): 26 sections, search jump w/ highlight, grounded chat (4 cites), summary/flashcards/quiz gen, TTS bar, PDF canvas 1180px, video storyboard+6 stills+playback, lock, leave/revisit, desktop+mobile shots. v12 re-verified after the AI strip (see v12 note above).

## v10 Study Dashboard native (first port — superseded by v11)
- `#/study-dashboard` is now the real dashboard, not an iframe: full app vendored to `src/study/` (22 `app/*.js` modules, `data/book.json` 26 sections, `book.pdf` page view; dev `tools/` + dashboard README intentionally not copied).
- v10 integration (AI version, superseded): plugin imports + `lockedFromChapter = 11` in main.pjs; route mounted a persistent `#studyRoot` sibling. v12: no plugin imports; route renders `STUDY.route()` into `#view` and wires via `STUDY.wire()`; leaving halts readaloud via `STUDY.halt()` + cancels speech.
- Collisions fixed by transform: dashboard CSS scoped under `#studyRoot` (`:root`→wrapper, `html[data-theme]`→wrapper, bare `html/body` dropped, element selectors prefixed); ids renamed (`app`→`stApp`, `toast`→`stToast`, `searchInput`→`stSearchInput`); theme/boot attrs now set on the wrapper; global `/`, j/k, Alt-arrows and `.cite` handlers run only on the study route (site search unaffected).
- Verified: 26 sections/22 chapters, BM25 search, ch11+ lock panel, grounded cited chat answer, citation jump, `/` opens site search on other routes, revisit instant. Book files ship with the Trust's permission (same as standalone dashboard).
- Server said one copied file was "deleted (pending)" mid-task: it was my own file-list bug (boot-overlay.js never copied). If a src file ever 404s as "deleted (pending)", first check it exists in the workspace.

## v9 topstrip removed (verified: 0 refs, desktop shot)
- The shouting black announcement bar is gone (HTML + all 5 CSS refs + print rule). Page opens straight into the slim cream header — contact lives in Connect + footer where it belongs.
- Lesson applied: announcement bars earn their place only for time-bound info (event countdown, live satsang); permanent shouting strips train visitors to ignore the header.

## v8 tablet/mobile header solidity + touch (verified @768/@390: row fits, buttons right, 44px targets)
- `#searchBtn{margin-left:auto}` ≤1120px pins search+burger right in burger mode; `flex:none` everywhere so the row can never push past the viewport; `html{overflow-x:clip}` kills page-level sideways shift on all browsers.
- 44px touch targets (≤600px + `pointer:coarse`); tap-highlight removed; Katha fact table wrapped in `.tscroll` swipe container.
- Your clipped-pill screenshot traced to content wider than the viewport shifting the bar on real tablets — harness audits show zero overflow now on home/katha/upanishads/connect/blogs/calendar/library.

## v7 logo-only mark, centered menu (verified: 42px logo box, nav 3px off-center, desktop shot)
- Brand text removed; logo-only link with `aria-label`; `nav.desk` centered via `margin:0 auto`; `.brand{flex:none}` so it can't stretch.
- Mobile keeps logo + search + burger row; caption rules retired with the text.

## v6 brand lockup that never collapses (verified: 1 line @390px, nav 51px)
- `.brand` gets `min-width:0` + nowrap/ellipsis; caption hidden ≤600px (desktop keeps full caption); logo 32px + tighter buttons on mobile.
- The 5-line wrap from your screenshot can't recur at any width.

## v5 slim feminine header + element polish (verified: light pill, rose caption, cream dropdown/drawer, burger ≤1120px, desktop+mobile shots)
- Killed the bulky dark pill: slim frosted-cream bar (20px radius, gold hairline, soft warm shadow), 36px logo, 17px espresso serif brand + rose letterspaced caption.
- Nav links small espresso caps with blush hover + rose active; dropdowns rebuilt as ivory cards (ink text); drawer rebuilt cream with rose group labels; burger/search become delicate outline buttons.
- Burger breakpoint 960px → 1120px so the 10-item nav never cramps; `.btn.line` given solid ivory bg (can never render dark); stats count-up 900ms → 700ms.
## v4 feminine premium layer (same brand tokens, softer hand)
- Type: Cormorant Garamond italic for kickers, hero shimmer words, quotes, mahavakyas, VOTD verse, stats, journey titles; Fraunces + Public Sans retained.
- Rose-gold (`#B76E79`/`#E0A387`) woven into the gold shimmer, buttons (gold→rose gradient), progress bar, ornaments — blush (`#F9E9DC`) panel tints, never replacing brand cream/gold/saffron.
- Falling petals (not dots) in heroes; ❁ ornaments capping every section rule + footer; gradient bar crowning each `page-hero`; hairline gold→rose thread atop every card; faint lotus-sprig stationery pattern on `body`; airier 1.76 line-height; softer warm shadows.
## v3 engagement + depth pass (all inside `index.html`, no build step)
- Journey chain nav (`journeyNav()`): previous/next cards across the 7 Devi Ji pages, appended by `render()`.
- Home Verse of the Day (`homeVerse()`): date-deterministic pick from `UPAN` key verses, dark gold panel after hero, links to Database.
- Katha study aids (`kathaAids()` + `spySections()`): reading time, Print/PDF button, per-verse Copy buttons (parsed from `VERSES_TXT`), scrollspy active state on the TOC.
- Animated stat count-ups (`animStats()`): IO-triggered, reduced-motion aware, exact final text restored.
- Search keyboard nav: ↑↓ to move, Enter to open (first hit if none selected), result count via hits.
- `#/sitemap` route (from `drawerGroups`) + footer link; richer `#/404` with search button + popular links; unknown routes get "Page not found" title.
- Ashram cards link Google Maps search URLs (fixed nested-quote concat bug — verify with grep).
- `ItemList` BlogPosting JSON-LD on `#/blogs`.
- Polish CSS: `::selection` gold, styled scrollbar, `.journeynav`/`.votd`/`.readtime`/TOC-active styles, card `:focus-within`, `.reveal` safety timeout (1600ms) so content can never stick hidden.
- Fixed: hero image `preload`, font `<link>`s moved out of `<style>`, instant scroll-to-top on route change.
## v2 world-class layer (all inside `index.html`, no build step)
- **SEO/meta**: full per-route titles + descriptions (`TITLES`/`DESCS`), OG + Twitter + canonical (absolute clean URL) + theme-color via `ensureMeta()` in `setSEO()`; JSON-LD per route (Article+FAQ+Breadcrumb on katha, CollectionPage on upanishads hubs, WebPage+Breadcrumb elsewhere); `$meta.image` social card (`src/images/social-share.jpg`, uploaded copy in `$meta`).
- **Perf**: non-blocking font links, hero `fetchpriority="high"`, lazy+async-decoded images everywhere (post-render pass fills missing `alt` from card headings), IO-lazy dashboard iframes (700px rootMargin) with shimmer skeleton + named titles, dots honoured under reduced-motion.
- **A11y**: skip link, `<main id="view">`, `aria-current`, `aria-haspopup/expanded` dropdowns (click + hover + Esc/outside-close), grouped mobile drawer with `aria-expanded`, focus-visible ring, 44px+ targets, toast `role="status"`, print stylesheet.
- **UX**: site search (`⌕` button or `/`, overlay over pages/Upanishads/blogs, Esc closes), scroll progress + back-to-top + header shadow, breadcrumbs with parent trails, Katha study aids (anchor TOC, share via Web Share/clipboard, copy-verses), validated newsletter with stored timestamp, grouped drawer (Devi Ji / Wisdom / Gather), instant scroll-to-top on route change (CSS smooth-scroll would otherwise animate it).
- **Robustness**: single delegated `[data-action]` click handler (`goto/totop/search-open/search-close/search-go/share/copy-verses/copy-verse/print`); `render()` re-applies crumbs, img hygiene, dropdown reset, SEO, embeds, dots, reveal. Known harness quirk: programmatic `scrollTo` fires no `scroll` event in the editor preview (smooth-scroll appears frozen there) — verified handler logic via synthetic events; real browsers unaffected. Second harness quirk: `getComputedStyle` reports frozen CSS-transition values (opacity 0) while screenshots prove correct rendering — trust screenshots over computed transition values here.

## Content sources
Copy distilled from the live Wix pages (Nov 2026 fetch, see `scratch/extract*.txt`
in the build session): home, about, childhood, preaching, foundation, guruji,
philosophy, events, library, upanishads, connect + RSS `blog-feed.xml`.
Images hotlink the site's own `static.wixstatic.com` CDN (stable); blog cards link
out to the original articles. `src/` holds no large assets by design.

## Trust / authority layer (Upanishads as last destination, Dec 2026)
- Hub `#/upanishads`: trustbar (lineage, Sanskrit editions, 3 translations, reviewed Dec 2026), "Why you can trust" cards, "Sources & method in brief", complete 13-text coverage table, "How to cite & corrections" box, 4-question FAQ + FAQPage JSON-LD.
- Katha `#/katha-upanishad`: reviewed/reading-time byline + dateModified, "Sources & how this guide was made" box (Anandashrama ed., Hume/Muller/Paramananda, no-AI note, numbering caveat), citation string, corrections via Connect.
- Database: library subtitle carries provenance line; full method stays in Sources tab; footer links "Sources & method" to `#/upanishads-database/sources`.
- CSS: `.trustbar/.trustgrid/.citebox/.covtable/.faqbox/.covwrap` (restrained paper cards; coverage table scrolls via existing `.tscroll` on phones).

## Design-system pass from GitHub skills (Dec 2026)
- Sources (public, fetched to scratch/design-skills/): Ralpberry-Labs/ui-ux-design-skill (MIT: tokens, type scale, spacing grid, contrast, review checklist), BekhruzTursunboev/Bexa FORGE skill (editorial dials, eyebrows, one-accent, section anatomy, banned-patterns), jpoindexter/design-engineering-canon (Tesler, progressive disclosure, Gestalt, UX laws). Dials chosen: SPATIAL_TENSION 5, MOTION_DEPTH 2 (restraint kept), STRUCTURE_CHAOS 2.
- Tokens added to :root in both builds: --space-1..16, --link (#8A4B0E, 6.6:1 on paper), --radius-lg/md/sm/xs, --shadow-1/2/btn, --z-sticky/top/toast/skip. Radius/shadow/z repointed at tokens.
- Contrast fixes (all AA now): .btn.maroon text white->night (6.8:1); saffron2 text-links -> --link (5.9-6.8:1); v5 maroon gradient dark end lifted to #D2731F. Kept: saffron2 for large display only (3.8:1, 3.0 needed).
- Type: fractional sizes collapsed to scale (10/11/11.5->12, 12.5->13, 13.5->14, 14.5->15, 15.5->16); Cormorant dropped (2-family rule, --seriff now Fraunces; font file no longer loaded); prose 75ch->65ch; stat numerals tabular.
- Spacing: section 40->48px, card/prose/hero/page-hero/news/side/ashram/stat paddings onto 4px grid; gaps 10->12, 6->8, 7->8.
- Section anatomy: .sec-eyebrow kickers on all 14 Upanishads-hub sections. Banned glows removed (.upil.on, .vedtile.on keep outline/bg). Exceptions: mobile hero/button padding kept (tuned tap targets); light-only brand (deliberate, dark hero zones give contrast range).
