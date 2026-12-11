import { h } from "../util.js";
import * as D from "../data.js";
import { chipRow } from "../components.js";

export function renderConcepts() {
  const allTags = [...new Set(D.CONCEPTS.flatMap((c) => c.tags))];
  let tag = null, q = "";
  const grid = h("div", { class: "grid cols-3" });
  const tagWrap = h("div");
  const search = h("input", { class: "tool-input", type: "search", placeholder: "Search concepts…" });
  const count = h("span", { class: "hint" });

  function paint() {
    const query = q.trim().toLowerCase();
    const list = D.CONCEPTS.filter((c) => {
      if (tag && !c.tags.includes(tag)) return false;
      if (query && ![c.dev, c.iast, c.en, c.tags.join(" ")].join(" ").toLowerCase().includes(query)) return false;
      return true;
    });
    grid.innerHTML = "";
    for (const c of list) {
      grid.append(h("div", { class: "card gloss" },
        h("div", { class: "g-head" }, h("span", { class: "g-dev dev" }, c.dev), h("span", { class: "g-iast" }, c.iast)),
        h("div", { class: "g-en" }, c.en),
        h("div", { class: "chips", style: { marginTop: "6px" } }, ...c.tags.map((t) => h("span", { class: "chip" }, t))),
      ));
    }
    count.textContent = list.length + " of " + D.CONCEPTS.length;
    if (!list.length) grid.append(h("div", { class: "empty" }, h("div", { class: "big dev" }, "अविद्या"), h("p", {}, "No concepts match.")));
  }
  function paintTags() {
    const row = chipRow(allTags.map((t) => ({ label: t, value: t })), tag, (v) => { tag = v; paintTags(); paint(); }, "All");
    tagWrap.firstChild ? tagWrap.firstChild.replaceWith(row) : tagWrap.append(row);
  }
  search.addEventListener("input", () => { q = search.value; paint(); });
  paintTags();
  paint();

  return h("div", { class: "view" },
    h("section", { class: "section" },
      h("div", { class: "section-head" }, h("h2", {}, "Key concepts"), count),
      h("p", { class: "muted", style: { maxWidth: "68ch" } }, "The vocabulary that the Upaniṣads assume, and the vocabulary they invent — the terms in which the teaching is transmitted."),
      h("div", { style: { display: "flex", gap: "16px", alignItems: "center", flexWrap: "wrap", margin: "14px 0" } }, search, tagWrap),
      grid,
    ),
  );
}
