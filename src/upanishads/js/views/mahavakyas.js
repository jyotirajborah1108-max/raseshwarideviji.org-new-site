import { h } from "../util.js";
import * as D from "../data.js";
import { state, go } from "../state.js";

function idFromSource(source) {
  const u = D.UPANISHADS.find((x) => source.startsWith(x.name));
  return u ? u.id : null;
}

export function renderMahavakyas() {
  const grid = h("div", { class: "grid cols-2" });
  for (const m of D.MAHAVAKYAS) {
    const id = idFromSource(m.source);
    grid.append(h("div", {
      class: "card makh" + (id ? " link" : ""),
      onclick: id ? () => { state.find = m.dev; go("read/" + id); } : null,
      title: id ? "Open in reader" : "",
    },
      h("div", { class: "sk" }, m.dev),
      h("div", { class: "ia" }, m.iast),
      h("div", { class: "en" }, m.en),
      h("div", { class: "src" }, m.source),
    ));
  }
  return h("div", { class: "view" },
    h("section", { class: "section" },
      h("div", { class: "section-head" }, h("h2", {}, "Mahāvākyas"), h("span", { class: "hint" }, "the great sayings")),
      h("p", { class: "muted", style: { maxWidth: "68ch" } }, "A mahāvākya is a single sentence in which a whole Upaniṣad is said to be contained. Traditionally four are drawn from the four Vedas; the Śvetāśvatara and other texts offer further declarations in the same spirit. Each one names the identity of the Self and Brahman."),
    ),
    grid,
    h("section", { class: "section" },
      h("div", { class: "section-head" }, h("h2", {}, "How the four fit together")),
      h("div", { class: "grid cols-2" },
        h("div", { class: "card" }, h("div", { class: "eyebrow" }, "Ṛg · Aitareya"), h("div", { class: "dev", style: { fontSize: "1.4rem", color: "var(--gold)" } }, "प्रज्ञानं ब्रह्म"), h("p", {}, "Consciousness, not matter or mere mind, is the substance of the real. The Self is that by which everything is known.")),
        h("div", { class: "card" }, h("div", { class: "eyebrow" }, "Yajur · Bṛhadāraṇyaka"), h("div", { class: "dev", style: { fontSize: "1.4rem", color: "var(--gold)" } }, "अहं ब्रह्मास्मि"), h("p", {}, "Said in the first person: not 'Brahman is the Self', but 'I am Brahman'. The knower is not outside what is known.")),
        h("div", { class: "card" }, h("div", { class: "eyebrow" }, "Sāma · Chāndogya"), h("div", { class: "dev", style: { fontSize: "1.4rem", color: "var(--gold)" } }, "तत्त्वमसि"), h("p", {}, "Said to another: you, just as you are, are That. The distance between seeker and sought is dissolved in the second person.")),
        h("div", { class: "card" }, h("div", { class: "eyebrow" }, "Atharva · Māṇḍūkya"), h("div", { class: "dev", style: { fontSize: "1.4rem", color: "var(--gold)" } }, "अयमात्मा ब्रह्म"), h("p", {}, "Said of the Self one can observe: this very self, here, is Brahman. It points to what is nearest and most overlooked.")),
      ),
    ),
  );
}
