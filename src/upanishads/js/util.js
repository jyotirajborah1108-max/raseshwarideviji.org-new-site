const NS = "upanishads";

export function h(tag, props, ...kids) {
  const e = document.createElement(tag);
  if (props) {
    for (const [k, v] of Object.entries(props)) {
      if (v == null || v === false) continue;
      if (k === "class") e.className = v;
      else if (k === "html") e.innerHTML = v;
      else if (k === "text") e.textContent = v;
      else if (k === "dataset") Object.assign(e.dataset, v);
      else if (k === "style" && typeof v === "object") Object.assign(e.style, v);
      else if (k.startsWith("on") && typeof v === "function") e.addEventListener(k.slice(2).toLowerCase(), v);
      else e.setAttribute(k, v);
    }
  }
  for (const kid of kids.flat(12)) {
    if (kid == null || kid === false) continue;
    e.append(kid.nodeType ? kid : document.createTextNode(String(kid)));
  }
  return e;
}

export const qs = (sel, root = document) => root.querySelector(sel);
export const qsa = (sel, root = document) => [...root.querySelectorAll(sel)];

export function esc(s) {
  return String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

export function mdLite(s) {
  let t = esc(s);
  t = t.replace(/\*\*([^*\n]+)\*\*/g, "<strong>$1</strong>").replace(/(^|[\s(])\*([^*\n]+)\*(?=[\s).,;:!?]|$)/g, "$1<em>$2</em>");
  t = t.replace(/`([^`\n]+)`/g, "<code>$1</code>");
  t = t.replace(/^\s*[-•]\s+/gm, "· ");
  return t.split(/\n{2,}/).map((p) => `<p>${p.replace(/\n/g, "<br>")}</p>`).join("");
}

/* Copy text to the clipboard. `navigator.clipboard.writeText` needs the
   TOP-LEVEL page to delegate the `clipboard-write` permission to our frame;
   perchance's wrapper does not, so it rejects inside the dashboard and the
   reader's "copy" button used to answer "copy failed". The legacy
   textarea + `document.execCommand("copy")` path needs no permission and works
   from a click in the frame, so it is tried first, with writeText as a backstop.
   Returns true, or a promise of true/false. */
export function copyToClipboard(text) {
  const s = String(text == null ? "" : text);
  try {
    const ta = h("textarea", { "aria-hidden": "true", readonly: "" });
    ta.value = s;
    ta.style.cssText = "position:fixed;top:0;left:0;width:2px;height:2px;padding:0;border:0;outline:0;box-shadow:none;background:transparent;opacity:0.01;font-size:16px;";
    document.body.append(ta);
    ta.focus({ preventScroll: true });
    ta.select();
    ta.setSelectionRange(0, s.length);
    const ok = !!(document.execCommand && document.execCommand("copy"));
    ta.remove();
    if (ok) return true;
  } catch (e) {}
  try {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      const p = navigator.clipboard.writeText(s);
      if (p && p.then) return p.then(() => true, () => false);
    }
  } catch (e) {}
  return false;
}

let _sans;
export async function toIast(dev) {
  if (!_sans) {
    const m = await import("https://esm.sh/sanscript");
    _sans = m.default && m.default.t ? m.default : m.Sanscript;
  }
  return _sans.t(dev, "devanagari", "iast");
}

export function debounce(fn, ms = 180) {
  let t;
  return (...a) => { clearTimeout(t); t = setTimeout(() => fn(...a), ms); };
}

export function shareLink(hash = "") {
  // Standalone hosts (Hostinger dist build) have no Perchance page URL —
  // share the real origin. On Perchance keep the top-level generator URL
  // (subdomain iframe URLs are not directly navigable).
  const h = String(hash || "");
  if (window.__DIST__ && !window.__HASHMODE && h.charAt(0) === "#") return location.origin + (h.slice(1) || "/");
  if (window.__DIST__) return location.origin + location.pathname + h;
  const name = window.generatorName || "";
  return `https://perchance.org/${name}${h || ""}`;
}

/* Fullscreen — a distraction-free reading mode, and the only thing that hides
   the browser's address bar AND title bar in every browser (a window.open
   popup already hides them in Chromium/Firefox, but Safari still shows the URL
   there). See README "Perchance branding on the page". */
export const FULLSCREEN_ENABLED = false;

export function fsElement() {
  return document.fullscreenElement || document.webkitFullscreenElement || null;
}

export function toggleFullscreen() {
  if (fsElement()) {
    try {
      const exit = document.exitFullscreen || document.webkitExitFullscreen;
      const p = exit && exit.call(document);
      if (p && p.catch) p.catch(() => {});
    } catch (e) {}
  } else {
    enterFullscreen();
  }
}

/* Enter fullscreen, never exit. `requestFullscreen` requires transient user
   activation, so this is a best-effort call: it is refused (and silently
   swallowed) when there is no gesture behind it. A flag keeps a second call in
   the middle of the first request from firing a duplicate request, and is
   cleared again if the request was refused so a later real gesture can retry. */
let _fsBusy = false;
export function enterFullscreen() {
  if (!FULLSCREEN_ENABLED) return;
  if (fsElement() || _fsBusy) return;
  const el = document.documentElement;
  const enter = el.requestFullscreen || el.webkitRequestFullscreen;
  if (!enter) return;
  _fsBusy = true;
  let p = null;
  try { p = enter.call(el); } catch (e) { _fsBusy = false; return; }
  if (p && p.then) p.then(() => { _fsBusy = false; }, () => { _fsBusy = false; });
  else _fsBusy = false;
}

export const fullscreenSupported = () => {
  if (document.fullscreenEnabled === false) return false;
  const el = document.documentElement;
  return !!(el.requestFullscreen || el.webkitRequestFullscreen);
};

/* Whether this is a phone/tablet. iPadOS 13+ reports a Macintosh user-agent, so
   the touch-points check catches it too. */
export const isMobile = () => {
  try {
    if (navigator.userAgentData && typeof navigator.userAgentData.mobile === "boolean") return navigator.userAgentData.mobile;
    const ua = navigator.userAgent || "";
    if (/Android|iPhone|iPod|Windows Phone|IEMobile|Opera Mini|Mobile/i.test(ua)) return true;
    if (/Macintosh/.test(ua) && (navigator.maxTouchPoints || 0) > 1) return true;
  } catch (e) {}
  return false;
};

/* Fullscreen IS offered on phones and tablets (set this to false to keep touch
   devices out of it). The trade-off: entering fullscreen makes the browser paint
   its own transient "… is now fullscreen — to exit …" notice, which names the
   perchance page. That notice is browser chrome — not a DOM node — so NO page
   code can style, hide, or suppress it; the only way to avoid seeing it is to
   never enter fullscreen. It fades on its own after a few seconds. Desktop has
   always shown it too, and it is the one thing that hides the browser's address
   AND title bars everywhere (incl. Safari), so it stays on by default for all
   devices; flip `FULLSCREEN_ON_MOBILE` to opt touch devices out. */
export const FULLSCREEN_ON_MOBILE = true;
export const fullscreenUseful = () => FULLSCREEN_ENABLED && fullscreenSupported() && (FULLSCREEN_ON_MOBILE || !isMobile());

/* The reader's first genuine gesture fills the
   screen when fullscreen is armed. Browsers grant fullscreen only to a real
   user gesture (`Element.requestFullscreen()` needs transient user
   activation), and a synthetic `.click()` is refused however it is scheduled.
   A trusted pointer or key event counts, so the reader's
   very first tap or keystroke is what actually enters fullscreen. It stays
   armed until fullscreen is entered, so the earliest gesture
   that the browser accepts wins.

   Deliberately `click` (and `keydown` for the keyboard), NOT
   `pointerdown`/`mousedown`/`touchstart`: entering fullscreen resizes the
   viewport and re-centres the gate, so a fullscreen request fired *between*
   mousedown and mouseup can move the button out from under the pointer and
   swallow the press. `click` fires only after the press has been delivered, so the layout
   shift can no longer cancel the button's own handler. */
const FIRST_GESTURE = ["click", "keydown"];
export function armFirstGestureFullscreen() {
  if (!FULLSCREEN_ENABLED || !fullscreenUseful() || fsElement()) return;
  const fire = () => {
    if (fsElement()) { disarm(); return; }
    enterFullscreen();
    setTimeout(() => { if (fsElement()) disarm(); }, 600);
  };
  const disarm = () => {
    for (const t of FIRST_GESTURE) document.removeEventListener(t, fire, true);
  };
  for (const t of FIRST_GESTURE) document.addEventListener(t, fire, true);
}

// src/ files live at the site root; resolve against the document's base URL so
// that links work both in the editor preview and in a saved generator.
const SRC_BASE = (() => {
  try {
    const u = new URL(document.baseURI || location.href);
    return u.origin + "/";
  } catch (e) { return "/"; }
})();
export function srcUrl(p) {
  return SRC_BASE + String(p).replace(/^\/+/, "");
}

export function dayIndex(n) {
  const d = new Date();
  const key = Date.UTC(d.getFullYear(), d.getMonth(), d.getDate());
  return ((Math.floor(key / 86400000) % n) + n) % n;
}

const ls = {
  get(k, d) { try { const v = localStorage.getItem("up_" + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem("up_" + k, JSON.stringify(v)); } catch (e) {} },
};

export const store = {
  prefs: { theme: "light", script: "dev", english: true, fontSize: 1.32, lastReader: "isha" },
  _kvf() { try { return window.root && window.root.kv ? window.root.kv[NS] : null; } catch (e) { return null; } },
  async init() {
    const kvf = this._kvf();
    let pf = null;
    if (kvf) { try { pf = await kvf.get("prefs"); } catch (e) {} }
    if (pf == null) pf = ls.get("prefs", null);
    if (pf && typeof pf === "object") {
      if (pf.paletteV !== 2) { delete pf.theme; pf.paletteV = 2; }
      Object.assign(this.prefs, pf);
    }
  },
  _persist() {
    const kvf = this._kvf();
    ls.set("prefs", this.prefs);
    try { if (kvf) kvf.set("prefs", this.prefs); } catch (e) {}
  },
  setPref(k, v) { this.prefs[k] = v; this._persist(); },
};

export function loader() {
  return h("span", { class: "loader" }, h("i"), h("i"), h("i"));
}

/* A transient, non-blocking notice pinned to the bottom of the window — used
   when an action cannot proceed but we deliberately do NOT want to change the
   current view (e.g. a popup-blocked download). */
export function flash(msg, ms = 5200) {
  let el = document.getElementById("flashMsg");
  if (!el) {
    el = h("div", { id: "flashMsg", class: "flash", role: "status", "aria-live": "polite" });
    document.body.append(el);
  }
  el.textContent = msg;
  el.classList.add("show");
  clearTimeout(el._t);
  el._t = setTimeout(() => el.classList.remove("show"), ms);
  return el;
}

export function emptyState(dev, text, action) {
  return h("div", { class: "empty" }, h("div", { class: "big dev" }, dev), h("p", {}, text), action || null);
}
