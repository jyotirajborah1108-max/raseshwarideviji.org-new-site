import { h, copyToClipboard } from "./util.js";
import * as D from "./data.js";
import { state, go } from "./state.js";

/* Shared cards: verse preview + filter chip rows. */
export function openVerse(id, find) {
  state.find = find || null;
  state.target = { id };
  go("read/" + id);
}

export function versePreview(v, opts = {}) {
  return h("div", {
    class: "card link vprev", style: { display: "flex", flexDirection: "column", gap: "12px" },
    onclick: () => openVerse(v.id, v.sk),
    title: "Open in reader",
  },
    h("div", { class: "chips" }, h("span", { class: "chip gold" }, v.theme), h("span", { class: "chip" }, D.byId[v.id] ? D.byId[v.id].name : v.id)),
    h("div", { class: "keyverse dev" }, v.sk),
    h("div", { class: "iast small" }, v.iast),
    h("div", { class: "ven", style: { fontFamily: "var(--serif)", fontSize: "1rem", color: "var(--ink-soft)" } }, v.en),
    h("div", { class: "ufoot", style: { marginTop: "auto" } }, h("span", {}, v.source)),
  );
}

export function chipRow(items, active, onPick, allLabel) {
  const row = h("div", { class: "chips" });
  if (allLabel) row.append(h("button", { class: "chip" + (active == null ? " on" : ""), onclick: () => onPick(null) }, allLabel));
  for (const it of items) {
    row.append(h("button", { class: "chip" + (active === it.value ? " on" : ""), onclick: () => onPick(it.value) }, it.label));
  }
  return row;
}
