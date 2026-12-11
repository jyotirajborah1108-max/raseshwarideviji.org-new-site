import { h } from "../util.js";
import * as D from "../data.js";
import { go } from "../state.js";
import { timelineChart, fmtYear } from "../charts.js";

const ERAS = [
  { key: "Early", cls: "e-early", blurb: "The oldest strata, largely in prose: the great 'forest' dialogues and cosmic hymns in which the Self is first sought and named. Composed roughly 800–500 BCE, in the centuries of the Buddha's contemporaries." },
  { key: "Middle", cls: "e-mid", blurb: "The verse Upaniṣads, composed as the Vedic world gave way to the epic age: more systematic, more psychological, structured around the question of death and liberation." },
  { key: "Late", cls: "e-late", blurb: "The theistic and devotional turn, where the one reality is addressed as Lord and teacher, and the way of yoga and devotion takes shape." },
];

const BANDS = [
  { label: "Early", sub: "800–500 BCE", start: -800, end: -450, cls: "b-early" },
  { label: "Middle", sub: "500–150 BCE", start: -450, end: -150, cls: "b-mid" },
  { label: "Late", sub: "150 BCE–820 CE", start: -150, end: 820, cls: "b-late" },
];

const LANES = [
  { cls: "veda", label: "Vedic corpus" },
  { cls: "up", label: "Principal Upaniṣads" },
  { cls: "later", label: "Later Vedānta" },
];

function legendRow(cls, label, note) {
  return h("div", { class: "tl-legend-row" },
    h("span", { class: "tl-legend-dot " + cls }),
    h("span", { class: "tl-legend-lab" }, label),
    note ? h("span", { class: "tl-legend-note" }, note) : null,
  );
}

export function renderTimeline() {
  const chart = h("div", { class: "chart tl-chart" },
    h("div", { class: "tl-chart-head" },
      h("div", {},
        h("h3", {}, "Where the Upaniṣads sit"),
        h("div", { class: "cap" }, "Dating is approximate and much debated; each bar shows a plausible span of composition."),
      ),
      h("div", { class: "tl-legend" }, h("span", { class: "tl-legend-h" }, "Colour key"), ...LANES.map((l) => legendRow(l.cls, l.label))),
    ),
    timelineChart(D.TIMELINE, { bands: BANDS, onClick: (e) => e.id && go("read/" + e.id) }),
  );

  const grid = h("div", { class: "grid cols-2" });
  for (const era of ERAS) {
    const items = D.UPANISHADS.filter((u) => u.era === era.key);
    grid.append(h("div", { class: "card era-card " + era.cls },
      h("div", { class: "eyebrow" }, era.key + " Upaniṣads"),
      h("p", { class: "muted small" }, era.blurb),
      h("div", { style: { display: "flex", flexDirection: "column", gap: "8px", marginTop: "10px" } },
        ...items.map((u) => h("div", {
          class: "card link", style: { padding: "10px 12px", display: "flex", gap: "12px", alignItems: "baseline", background: "var(--panel-2)" },
          onclick: () => go("read/" + u.id),
        },
          h("span", { class: "dev", style: { color: "var(--gold)" } }, u.dev),
          h("span", { style: { fontWeight: 600 } }, u.name),
          h("span", { class: "muted small", style: { marginLeft: "auto" } }, u.period),
        )),
      ),
    ));
  }

  const span = D.TIMELINE.reduce((a, e) => ({ from: Math.min(a.from, e.start), to: Math.max(a.to, e.end) }), { from: Infinity, to: -Infinity });

  return h("div", { class: "view" },
    h("div", { class: "tl-hero" },
      h("div", { class: "hero-card" },
        h("div", { class: "eyebrow" }, "उपनिषद् · कालक्रमः"),
        h("h2", {}, "A tradition, not a book."),
        h("p", { class: "lead" }, "The Upaniṣads were not written at one time or by one hand. They were composed, recited and re-composed across roughly a thousand years — the " + spanLine(span.from, span.to) + " — each generation answering the one before it. Here is the shape of that conversation."),
        h("div", { class: "hero-actions" },
          h("button", { class: "btn primary", onclick: () => go("library") }, "Browse the thirteen"),
          h("button", { class: "btn", onclick: () => go("read/" + (D.UPANISHADS[0] && D.UPANISHADS[0].id || "isha")) }, "Start reading"),
        ),
      ),
    ),
    chart,
    h("section", { class: "section" },
      h("div", { class: "section-head" }, h("h2", {}, "Three waves of composition"), h("span", { class: "hint" }, "colour-coded above")),
      grid,
    ),
    h("section", { class: "section" },
      h("div", { class: "card" },
        h("div", { class: "eyebrow" }, "A note on dates"),
        h("p", { class: "muted", style: { marginBottom: 0 } }, "The Upaniṣads were composed and re-composed orally over centuries before being written down, so any single date is a fiction of convenience. The traditional ordering places the verse Upaniṣads alongside the early prose ones, while modern scholarship tends to date the great prose Upaniṣads — Chāndogya, Bṛhadāraṇyaka, Taittirīya, Aitareya — earliest, with Śvetāśvatara and Maitrāyaṇī later and visibly influenced by Sāṃkhya and Yoga. What matters for reading is not the chronology but the conversation: the later texts quote, answer and re-work the earlier ones."),
      ),
    ),
  );
}

function spanLine(from, to) {
  return fmtYear(from) + " to " + fmtYear(to);
}
