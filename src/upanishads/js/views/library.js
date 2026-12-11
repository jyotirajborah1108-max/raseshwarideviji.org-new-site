import { h } from "../util.js";
import * as D from "../data.js";
import { state, go } from "../state.js";
import { chipRow } from "../components.js";

function libraryCard(u) {
  const vy = state.verses.find((v) => v.id === u.id);
  const card = h("div", { class: "card link ucard", onclick: () => go("read/" + u.id) },
    h("div", { class: "uhead" },
      h("div", {},
        h("h3", { class: "uname" }, u.name),
        h("div", { class: "udev" }, u.dev),
      ),
      h("div", { class: "chips" }, h("span", { class: "chip gold" }, u.era)),
    ),
    h("div", { class: "umeaning" }, u.meaning),
    h("div", { class: "usummary" }, u.summary),
  );
  if (vy) card.append(h("div", { class: "keyverse" }, vy.sk, h("span", { class: "tr" }, vy.en)));
  card.append(h("div", { class: "ufoot" },
    h("span", {}, u.vedaShort),
    h("span", {}, u.mantras + " mantras · " + u.form),
    h("span", { class: "muted" }, "read →"),
  ));
  card.append(h("div", { class: "chips" },
    ...u.themes.slice(0, 3).map((t) => h("span", { class: "chip" }, t)),
    (() => {
      const n = D.translatorList(u).length;
      return h("span", { class: "chip teal" }, n > 1 ? `English · ${n} translations` : "full English · Hume");
    })(),
  ));
  return card;
}

export function renderLibrary() {
  let veda = null, era = null, q = "";

  const grid = h("div", { class: "grid cols-3" });
  const fVeda = h("div");
  const fEra = h("div");
  const fSearch = h("input", { class: "tool-input", type: "search", placeholder: "Filter by name, theme, idea…" });
  const count = h("span", { class: "hint" });

  function paint() {
    const query = q.trim().toLowerCase();
    const list = D.UPANISHADS.filter((u) => {
      if (veda && !D.VEDAS.find((v) => v.name === veda).ids.includes(u.id)) return false;
      if (era && u.era !== era) return false;
      if (query) {
        const hay = [u.name, u.dev, u.meaning, u.summary, u.themes.join(" "), u.keyIdeas.join(" "), u.vedaShort, u.school].join(" ").toLowerCase();
        if (!hay.includes(query)) return false;
      }
      return true;
    });
    grid.innerHTML = "";
    for (const u of list) grid.append(libraryCard(u));
    count.textContent = `${list.length} of ${D.UPANISHADS.length} Upaniṣads`;
    if (!list.length) grid.append(h("div", { class: "empty" }, h("div", { class: "big dev" }, "रिक्तम्"), h("p", {}, "Nothing matches those filters.")));
  }

  fVeda.append(chipRow(D.VEDAS.map((v) => ({ label: v.name + " " + v.dev, value: v.name })), veda, (v) => { veda = v; paintF(); }, "All Vedas"));
  fEra.append(chipRow(["Early", "Middle", "Late"].map((e) => ({ label: e, value: e })), era, (v) => { era = v; paintF(); }, "All eras"));
  function paintF() {
    fVeda.firstChild.replaceWith(chipRow(D.VEDAS.map((v) => ({ label: v.name + " " + v.dev, value: v.name })), veda, (v) => { veda = v; paintF(); }, "All Vedas"));
    fEra.firstChild.replaceWith(chipRow(["Early", "Middle", "Late"].map((e) => ({ label: e, value: e })), era, (v) => { era = v; paintF(); }, "All eras"));
    paint();
  }
  fSearch.addEventListener("input", () => { q = fSearch.value; paint(); });
  paint();

  return h("div", { class: "view" },
    h("section", { class: "section" },
      h("div", { class: "section-head" }, h("h2", {}, "The thirteen principal Upaniṣads"), count),
      h("p", { class: "muted", style: { marginTop: 0 } }, "The Mukhya Upaniṣads — the core canon commented on by Śaṅkara, traditionally arranged with the older prose Upaniṣads first. Sanskrit from named public-domain printed editions; English: Hume (1921), Müller (1879–84), Paramananda (1919) where available — full method in the Sources tab."),
      h("div", { style: { display: "flex", gap: "10px", flexWrap: "wrap", alignItems: "center", margin: "14px 0" } }, fSearch),
      h("div", { style: { display: "flex", gap: "20px", flexWrap: "wrap" } },
        h("div", { style: { display: "flex", gap: "8px", alignItems: "center" } }, h("span", { class: "eyebrow" }, "Veda"), fVeda),
        h("div", { style: { display: "flex", gap: "8px", alignItems: "center" } }, h("span", { class: "eyebrow" }, "Era"), fEra),
      ),
      h("div", { style: { marginTop: "20px" } }, grid),
    ),
  );
}
