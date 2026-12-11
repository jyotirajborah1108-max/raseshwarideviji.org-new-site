export const state = {
  verses: [],
  target: null,
  find: null,
  slip: null,
  route: () => {},
};

const UD_BASE = "#/upanishads-database";
export function go(sub) {
  const clean = String(sub).replace(/^#?\/?/, "").replace(/^upanishads-database\/?/, "");
  const t = clean ? UD_BASE + "/" + clean : UD_BASE;
  if (location.hash === t) { try { state.route(); } catch (e) {} }
  else location.hash = t;
}

export function parseRoute(sub) {
  const raw = String(sub == null ? "" : sub);
  const all = raw.split("/").filter((x) => x !== "");
  // `~flags` (e.g. `~popup`) are view modifiers, not path parts.
  const flags = all.filter((p) => p.charAt(0) === "~").map((p) => p.slice(1).toLowerCase());
  const parts = all.filter((p) => p.charAt(0) !== "~");
  return { name: parts[0] || "library", parts: parts.slice(1), flags };
}
