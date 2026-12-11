import { h } from "./util.js";

const PALETTE = ["#a5661b", "#d9a441", "#6b8571", "#44618a", "#9a5379", "#b8791f", "#4f7d63", "#a8842a", "#5f7599", "#b07350"];

export function barChart(items, opts = {}) {
  const max = opts.max || Math.max(1, ...items.map((i) => i.value));
  const list = h("div", { class: "barlist" });
  for (const it of items) {
    const fill = h("div", { class: "fill", style: { width: "0%" } });
    const row = h("div", { class: "barrow", title: it.title || it.label, onclick: opts.onClick ? () => opts.onClick(it) : null },
      h("div", { class: "lab" }, h("span", {}, it.label), it.dev ? h("span", { class: "dev" }, it.dev) : null),
      h("div", { class: "track" }, fill),
      h("div", { class: "val" }, it.display || it.value),
    );
    list.append(row);
    requestAnimationFrame(() => requestAnimationFrame(() => { fill.style.width = Math.round((it.value / max) * 100) + "%"; }));
  }
  return list;
}

function arcPath(cx, cy, r, a0, a1) {
  const p = (a) => [cx + r * Math.cos(a), cy + r * Math.sin(a)];
  const [x0, y0] = p(a0), [x1, y1] = p(a1);
  const large = a1 - a0 > Math.PI ? 1 : 0;
  return `M ${cx} ${cy} L ${x0} ${y0} A ${r} ${r} 0 ${large} 1 ${x1} ${y1} Z`;
}

export function donut(slices, opts = {}) {
  const size = opts.size || 190, r = size / 2 - 8, cx = size / 2, cy = size / 2;
  const total = slices.reduce((a, s) => a + s.value, 0) || 1;
  const svgNS = "http://www.w3.org/2000/svg";
  const svg = document.createElementNS(svgNS, "svg");
  svg.setAttribute("viewBox", `0 0 ${size} ${size}`);
  svg.setAttribute("width", size); svg.setAttribute("height", size);
  let a = -Math.PI / 2;
  const legend = h("div", { class: "legend" });
  slices.forEach((s, i) => {
    const frac = s.value / total;
    const a1 = a + frac * Math.PI * 2;
    const color = s.color || PALETTE[i % PALETTE.length];
    const path = document.createElementNS(svgNS, "path");
    path.setAttribute("d", arcPath(cx, cy, r, a, a1 - 0.012));
    path.setAttribute("fill", color);
    path.setAttribute("stroke", "var(--bg)");
    path.setAttribute("stroke-width", "2");
    if (opts.onClick) { path.style.cursor = "pointer"; path.addEventListener("click", () => opts.onClick(s)); }
    svg.append(path);
    a = a1;
    legend.append(h("div", { class: "row" },
      h("span", { class: "dot", style: { background: color } }),
      h("span", {}, s.label),
      h("span", { class: "n" }, s.display || s.value)));
  });
  const hole = document.createElementNS(svgNS, "circle");
  hole.setAttribute("cx", cx); hole.setAttribute("cy", cy); hole.setAttribute("r", r * 0.58);
  hole.setAttribute("fill", "color-mix(in srgb, var(--panel-solid) 70%, transparent)");
  svg.append(hole);
  const center = document.createElementNS(svgNS, "text");
  center.setAttribute("x", cx); center.setAttribute("y", cy - 4); center.setAttribute("text-anchor", "middle");
  center.setAttribute("fill", "var(--gold)"); center.setAttribute("font-family", "var(--serif)");
  center.setAttribute("font-size", "30"); center.setAttribute("font-weight", "600");
  center.textContent = opts.centerValue != null ? opts.centerValue : total;
  const sub = document.createElementNS(svgNS, "text");
  sub.setAttribute("x", cx); sub.setAttribute("y", cy + 18); sub.setAttribute("text-anchor", "middle");
  sub.setAttribute("fill", "var(--muted)"); sub.setAttribute("font-size", "11");
  sub.setAttribute("letter-spacing", "1.5");
  sub.textContent = (opts.centerLabel || "").toUpperCase();
  svg.append(center, sub);
  return h("div", { class: "donut-wrap" }, svg, legend);
}

/* A Gantt-style timeline: one labelled row per event, grouped into lanes, all
   sharing one time axis. Row-per-event (rather than packing several bars into a
   lane) keeps every label fully readable no matter how short its span is, which
   matters here because the shortest spans (e.g. Śaṅkara) are only a few percent
   of the axis. Vertical era bands + gridlines + the animated gradient pills give
   it depth. opts.bands = [{label, sub, start, end, cls}], opts.groups = [[kind,
   title]], opts.onClick(event) fires for events carrying an `id`. */
export function timelineChart(events, opts = {}) {
  const from = opts.from != null ? opts.from : Math.min(...events.map((e) => e.start));
  const to = opts.to != null ? opts.to : Math.max(...events.map((e) => e.end));
  const span = to - from || 1;
  const x = (year) => `${((year - from) / span) * 100}%`;
  const w = (a, b) => `${((b - a) / span) * 100}%`;

  const bands = opts.bands || [];
  const groups = opts.groups || [["veda", "Vedic corpus"], ["upanishad", "Principal Upaniṣads"], ["later", "Later Vedānta"]];
  const step = span > 2500 ? 500 : 250;
  const ticks = [];
  for (let yr = Math.ceil(from / step) * step; yr <= to; yr += step) ticks.push(yr);

  const rows = h("div", { class: "tl-rows" });

  /* Background layer spans only the plot column (to the right of the label
     column): faint century gridlines, then the tinted era columns. */
  const bg = h("div", { class: "tl-bg" });
  for (const yr of ticks) bg.append(h("div", { class: "tl-grid", style: { left: x(yr) } }));
  for (const b of bands) bg.append(h("div", { class: "tl-band " + (b.cls || ""), style: { left: x(b.start), width: w(b.start, b.end) } }));
  rows.append(bg);

  /* Era caption row, sitting at the top of the plot. */
  if (bands.length) {
    rows.append(h("div", { class: "tl-bandrow" },
      h("div", {}),
      h("div", { class: "tl-bandcells" }, ...bands.map((b) => h("div", { class: "tl-bandcell " + (b.cls || ""), style: { left: x(b.start), width: w(b.start, b.end) } },
        h("span", { class: "t" }, b.label),
        b.sub ? h("span", { class: "s" }, b.sub) : null,
      ))),
    ));
  }

  let order = 0, firstGroup = true;
  for (const [kind, title] of groups) {
    const list = events.filter((e) => (e.kind || "upanishad") === kind);
    if (!list.length) continue;
    rows.append(h("div", { class: "tl-group" + (firstGroup ? " first" : "") }, h("span", {}, title)));
    firstGroup = false;
    for (const e of list) {
      const seg = h("div", { class: "tl-seg " + kind, style: { left: x(e.start), width: "0%" } });
      const delay = 0.05 * order++;
      setTimeout(() => { seg.style.transitionDelay = delay + "s"; seg.style.width = w(e.start, e.end); }, 30);
      rows.append(h("div", { class: "tl-row" + (e.id && opts.onClick ? " link" : ""), title: `${e.label} (${fmtYear(e.start)} – ${fmtYear(e.end)})`, onclick: e.id && opts.onClick ? () => opts.onClick(e) : null },
        h("div", { class: "tl-name" },
          h("span", { class: "tl-name-t" }, e.label),
          h("span", { class: "tl-years" }, fmtYear(e.start) + " – " + fmtYear(e.end)),
        ),
        h("div", { class: "tl-track" }, seg),
      ));
    }
  }

  rows.append(h("div", { class: "tl-axisrow" },
    h("div", {}),
    h("div", { class: "tl-axistrack" }, ...ticks.map((yr) => h("div", { class: "tl-tick", style: { left: x(yr) } }, fmtYear(yr)))),
  ));

  return h("div", { class: "tl" }, rows);
}

export function fmtYear(y) {
  return y < 0 ? `${-y} BCE` : `${y} CE`;
}
