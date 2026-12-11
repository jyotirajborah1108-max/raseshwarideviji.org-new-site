import * as Astro from "https://esm.sh/astronomy-engine@2.1.19";

const R2D = 180 / Math.PI;
const DAY = 86400000;
const norm = (x) => ((x % 360) + 360) % 360;

export const TITHI_NAMES = [
  "Pratipada", "Dwitiya", "Tritiya", "Chaturthi", "Panchami", "Shashthi",
  "Saptami", "Ashtami", "Navami", "Dashami", "Ekadashi", "Dwadashi",
  "Trayodashi", "Chaturdashi", "Purnima",
];
export const TITHI_NAMES_KRISHNA = [
  "Pratipada", "Dwitiya", "Tritiya", "Chaturthi", "Panchami", "Shashthi",
  "Saptami", "Ashtami", "Navami", "Dashami", "Ekadashi", "Dwadashi",
  "Trayodashi", "Chaturdashi", "Amavasya",
];
export const NAKSHATRA_NAMES = [
  "Ashwini", "Bharani", "Krittika", "Rohini", "Mrigashira", "Ardra",
  "Punarvasu", "Pushya", "Ashlesha", "Magha", "Purva Phalguni",
  "Uttara Phalguni", "Hasta", "Chitra", "Swati", "Vishakha", "Anuradha",
  "Jyeshtha", "Mula", "Purva Ashadha", "Uttara Ashadha", "Shravana",
  "Dhanishtha", "Shatabhisha", "Purva Bhadrapada", "Uttara Bhadrapada", "Revati",
];
export const YOGA_NAMES = [
  "Vishkambha", "Priti", "Ayushman", "Saubhagya", "Shobhana", "Atiganda",
  "Sukarma", "Dhriti", "Shula", "Ganda", "Vriddhi", "Dhruva", "Vyaghata",
  "Harshana", "Vajra", "Siddhi", "Vyatipata", "Variyana", "Parigha", "Shiva",
  "Siddha", "Sadhya", "Shubha", "Shukla", "Brahma", "Indra", "Vaidhriti",
];
export const KARANA_NAMES = [
  "Kimstughna", "Bava", "Balava", "Kaulava", "Taitila", "Garaja", "Vanija",
  "Vishti", "Shakuni", "Chatushpada", "Naga",
];
const KARANA_MOVABLE = ["Bava", "Balava", "Kaulava", "Taitila", "Garaja", "Vanija", "Vishti"];
export const RASHI_NAMES = [
  "Mesha", "Vrishabha", "Mithuna", "Karka", "Simha", "Kanya",
  "Tula", "Vrishchika", "Dhanu", "Makara", "Kumbha", "Meena",
];
export const AMANTA_MONTHS = [
  "Chaitra", "Vaishakha", "Jyeshtha", "Ashadha", "Shravana", "Bhadrapada",
  "Ashwina", "Kartika", "Margashirsha", "Pausha", "Magha", "Phalguna",
];
export const VARA_NAMES = [
  "Ravivara", "Somavara", "Mangalavara", "Budhavara", "Guruvara", "Shukravara", "Shanivara",
];
export const VARA_SHORT = ["Ravi", "Soma", "Mangala", "Budha", "Guru", "Shukra", "Shani"];

const RAHU_SEGMENT = [8, 2, 7, 5, 6, 4, 3];
const YAMA_SEGMENT = [5, 4, 3, 2, 1, 7, 6];
const GULIKA_SEGMENT = [7, 6, 5, 4, 3, 2, 1];

// ---------------------------------------------------------------- time zones

export function tzOffsetMs(date, tz) {
  const dtf = new Intl.DateTimeFormat("en-US", {
    timeZone: tz, hour12: false,
    year: "numeric", month: "2-digit", day: "2-digit",
    hour: "2-digit", minute: "2-digit", second: "2-digit",
  });
  const p = {};
  for (const part of dtf.formatToParts(date)) p[part.type] = part.value;
  const hour = p.hour === "24" ? "00" : p.hour;
  const asUTC = Date.UTC(+p.year, +p.month - 1, +p.day, +hour, +p.minute, +p.second);
  return asUTC - date.getTime();
}

export function zonedToUtc(y, m, d, h, mi, tz) {
  const guess = Date.UTC(y, m - 1, d, h, mi, 0);
  let off = tzOffsetMs(new Date(guess), tz);
  off = tzOffsetMs(new Date(guess - off), tz);
  return new Date(guess - off);
}

export function localParts(date, tz) {
  const dtf = new Intl.DateTimeFormat("en-US", {
    timeZone: tz, hour12: false, weekday: "short",
    year: "numeric", month: "2-digit", day: "2-digit",
    hour: "2-digit", minute: "2-digit",
  });
  const p = {};
  for (const part of dtf.formatToParts(date)) p[part.type] = part.value;
  return {
    y: +p.year, m: +p.month, d: +p.day,
    h: p.hour === "24" ? 0 : +p.hour, mi: +p.minute,
  };
}

export function localDateISO(date, tz) {
  const p = localParts(date, tz);
  return `${p.y}-${String(p.m).padStart(2, "0")}-${String(p.d).padStart(2, "0")}`;
}

export function fmtTime(date, tz) {
  if (!date) return null;
  const p = localParts(date, tz);
  const h12 = p.h % 12 === 0 ? 12 : p.h % 12;
  return `${h12}:${String(p.mi).padStart(2, "0")} ${p.h < 12 ? "AM" : "PM"}`;
}

// ---------------------------------------------------------------- astronomy

function julianCenturies(date) {
  return (date.getTime() / DAY + 2440587.5 - 2451545.0) / 36525;
}

// Lahiri (Chitrapaksha) ayanamsa: J2000 value + accumulated general precession in longitude.
export function ayanamsa(date) {
  const T = julianCenturies(date);
  const prec = 5028.796195 * T + 1.1054348 * T * T + 0.00007964 * T * T * T;
  return 23.85319 + prec / 3600;
}

function eclipticLongitude(vec, time) {
  const R = Astro.Rotation_EQJ_ECT(time);
  const v = Astro.RotateVector(R, vec);
  return norm(Math.atan2(v.y, v.x) * R2D);
}

export function sunLongitude(date) {
  const t = Astro.MakeTime(date);
  return norm(eclipticLongitude(Astro.GeoVector(Astro.Body.Sun, t, true), t) - ayanamsa(date));
}

export function moonLongitude(date) {
  const t = Astro.MakeTime(date);
  return norm(eclipticLongitude(Astro.GeoMoon(t), t) - ayanamsa(date));
}

export function sunTropicalLongitude(date) {
  const t = Astro.MakeTime(date);
  return eclipticLongitude(Astro.GeoVector(Astro.Body.Sun, t, true), t);
}

// elongation of the Moon from the Sun, 0..360 (0 = new moon, 180 = full moon)
export function tithiAngle(date) {
  const t = Astro.MakeTime(date);
  const R = Astro.Rotation_EQJ_ECT(t);
  const s = Astro.RotateVector(R, Astro.GeoVector(Astro.Body.Sun, t, true));
  const m = Astro.RotateVector(R, Astro.GeoMoon(t));
  return norm(Math.atan2(m.y, m.x) * R2D - Math.atan2(s.y, s.x) * R2D);
}

export const tithiIndex = (date) => Math.floor(tithiAngle(date) / 12) + 1;
export const nakshatraIndex = (date) => Math.floor(moonLongitude(date) / (360 / 27)) + 1;
export const yogaIndex = (date) => Math.floor(norm(sunLongitude(date) + moonLongitude(date)) / (360 / 27)) + 1;
export const sunSignIndex = (date) => Math.floor(sunLongitude(date) / 30);
export function nakshatraPada(date) {
  const within = moonLongitude(date) % (360 / 27);
  return Math.floor(within / (360 / 108)) + 1;
}

export function karanaName(date) {
  const k = Math.floor(tithiAngle(date) / 6); // 0..59
  if (k === 0) return "Kimstughna";
  if (k >= 1 && k <= 56) return KARANA_MOVABLE[(k - 1) % 7];
  return ["Shakuni", "Chatushpada", "Naga"][k - 57];
}

export function tithiName(index) {
  return index <= 15 ? TITHI_NAMES[index - 1] : TITHI_NAMES_KRISHNA[index - 16];
}

// ------------------------------------------------------------- transitions

function signedAhead(value, target) {
  return ((value - target + 540) % 360) - 180;
}

function nextCrossing(fn, start, target, maxHours = 60) {
  const step = 20 * 60000;
  let t = start.getTime();
  let a = signedAhead(fn(new Date(t)), target);
  const steps = Math.ceil((maxHours * 60) / 20);
  for (let i = 0; i < steps; i++) {
    const nt = t + step;
    const b = signedAhead(fn(new Date(nt)), target);
    if (b >= 0 && a < 0) {
      let lo = t, hi = nt;
      for (let k = 0; k < 46; k++) {
        const mid = (lo + hi) / 2;
        if (signedAhead(fn(new Date(mid)), target) < 0) lo = mid; else hi = mid;
      }
      return new Date((lo + hi) / 2);
    }
    t = nt; a = b;
  }
  return null;
}

export function nextTithiEnd(date) {
  return nextCrossing(tithiAngle, date, tithiIndex(date) * 12, 40);
}
export function nextNakshatraEnd(date) {
  return nextCrossing(moonLongitude, date, nakshatraIndex(date) * (360 / 27), 40);
}
export function nextYogaEnd(date) {
  return nextCrossing((d) => norm(sunLongitude(d) + moonLongitude(d)), date, yogaIndex(date) * (360 / 27), 40);
}

// ------------------------------------------------------------ rise and set

function riseSet(body, observer, direction, start, tz, wantISO) {
  const ev = Astro.SearchRiseSet(body, observer, direction, start, 1.6);
  if (!ev) return null;
  return wantISO ? localDateISO(ev.date, tz) : ev.date;
}

function anchorsForDay(sunrise, sunset, nextSunrise) {
  const sr = sunrise.getTime();
  const ss = sunset.getTime();
  const dayLen = Math.max(ss - sr, 1);
  const nightEnd = nextSunrise ? nextSunrise.getTime() : ss + 12 * 3600000;
  return {
    sunrise: new Date(sr),
    aparahna: new Date(sr + dayLen * 0.7),
    pradosh: new Date(ss + dayLen * 0.16),
    nishita: new Date((ss + nightEnd) / 2),
  };
}

// ------------------------------------------------------------ lunar months

function scanNewMoons(startUTC, endUTC) {
  const out = [];
  const step = 6 * 3600000;
  let t = startUTC.getTime();
  let v = tithiAngle(new Date(t));
  const limit = endUTC.getTime();
  while (t < limit) {
    const nt = t + step;
    const nv = tithiAngle(new Date(nt));
    if (nv < v) {
      let lo = t, hi = nt;
      for (let k = 0; k < 46; k++) {
        const mid = (lo + hi) / 2;
        if (tithiAngle(new Date(mid)) > 180) lo = mid; else hi = mid;
      }
      out.push(new Date((lo + hi) / 2));
    }
    v = nv; t = nt;
  }
  return out;
}

function monthInfoForNewMoon(newMoon, nextNewMoon) {
  const signAtStart = sunSignIndex(newMoon);
  const signBeforeNext = sunSignIndex(new Date(nextNewMoon.getTime() - 3600000));
  const adhika = signAtStart === signBeforeNext;
  const nameIndex = (signAtStart - 11 + 12) % 12;
  return { nameIndex, adhika, start: newMoon };
}

// --------------------------------------------------------------- assembler

export function computeDays(startISO, count, loc, rules = [], ctx = {}) {
  const [sy, sm, sd] = startISO.split("-").map(Number);
  const observer = new Astro.Observer(loc.lat, loc.lon, loc.alt || 0);
  const days = [];

  // lunar month context: scan new moons from ~40 days before the range
  const rangeStartUTC = zonedToUtc(sy, sm, sd, 0, 0, loc.tz);
  const newMoons = scanNewMoons(new Date(rangeStartUTC.getTime() - 40 * DAY), new Date(rangeStartUTC.getTime() + (count + 3) * DAY));
  const months = newMoons.map((nm, i) => monthInfoForNewMoon(nm, newMoons[i + 1] || new Date(nm.getTime() + 29.6 * DAY)));

  for (let i = 0; i < count; i++) {
    const civil = new Date(Date.UTC(sy, sm - 1, sd + i));
    const cy = civil.getUTCFullYear(), cm = civil.getUTCMonth() + 1, cd = civil.getUTCDate();
    const dayStartUTC = zonedToUtc(cy, cm, cd, 0, 0, loc.tz);
    const nextStartUTC = zonedToUtc(cy, cm, cd + 1, 0, 0, loc.tz);

    const sunrise = riseSet(Astro.Body.Sun, observer, +1, dayStartUTC, loc.tz, false);
    const sunset = riseSet(Astro.Body.Sun, observer, -1, dayStartUTC, loc.tz, false);
    const nextSunrise = riseSet(Astro.Body.Sun, observer, +1, nextStartUTC, loc.tz, false);
    const moonrise = riseSet(Astro.Body.Moon, observer, +1, dayStartUTC, loc.tz, false);
    const moonset = riseSet(Astro.Body.Moon, observer, -1, dayStartUTC, loc.tz, false);

    const refSunrise = sunrise || zonedToUtc(cy, cm, cd, 6, 0, loc.tz);
    const anchors = sunrise && sunset
      ? anchorsForDay(sunrise, sunset, nextSunrise)
      : { sunrise: refSunrise, aparahna: refSunrise, pradosh: refSunrise, nishita: refSunrise };

    // the lunar month currently running (its new-moon start is at or before sunrise)
    let mi = 0;
    for (let k = 0; k < months.length; k++) if (months[k].start.getTime() <= refSunrise.getTime()) mi = k;
    const amanta = months[mi];
    const tithiAtSunrise = tithiIndex(refSunrise);
    const isKrishna = tithiAtSunrise > 15;
    const purnimantaIndex = (amanta.nameIndex + (isKrishna ? 1 : 0)) % 12;
    const monthPrefix = amanta.adhika ? "Adhika " : "";

    const weekday = civil.getUTCDay();

    days.push({
      iso: `${cy}-${String(cm).padStart(2, "0")}-${String(cd).padStart(2, "0")}`,
      year: cy, month: cm, day: cd, weekday,
      varaIndex: weekday,
      sunrise, sunset, nextSunrise, moonrise, moonset, anchors,
      tithi: tithiAtSunrise,
      tithiName: tithiName(tithiAtSunrise),
      paksha: isKrishna ? "krishna" : "shukla",
      nakshatra: nakshatraIndex(refSunrise),
      pada: nakshatraPada(refSunrise),
      yoga: yogaIndex(refSunrise),
      karana: karanaName(refSunrise),
      sunSign: sunSignIndex(refSunrise),
      amantaMonth: monthPrefix + AMANTA_MONTHS[amanta.nameIndex],
      amantaMonthIndex: amanta.nameIndex,
      adhika: amanta.adhika,
      purnimantaMonth: monthPrefix + AMANTA_MONTHS[purnimantaIndex],
      purnimantaMonthIndex: purnimantaIndex,
      festivals: [],
      events: [],
      _anchorTithi: {
        sunrise: tithiAtSunrise,
        aparahna: tithiIndex(anchors.aparahna),
        pradosh: tithiIndex(anchors.pradosh),
        nishita: tithiIndex(anchors.nishita),
      },
    });
  }

  if (rules.length) applyTithiRules(days, rules, ctx);
  return days;
}

function applyTithiRules(days, rules, ctx) {
  for (const rule of rules) {
    let lastMatch = -10;
    for (let i = 0; i < days.length; i++) {
      const d = days[i];
      const t = d._anchorTithi[rule.anchor || "sunrise"];
      if (!t) continue;
      const pakshaOk = !rule.paksha || (rule.paksha === "krishna" ? t > 15 : t <= 15);
      const tithiNum = t > 15 ? t - 15 : t;
      if (!pakshaOk || tithiNum !== rule.tithi) continue;
      if (rule.month && d.purnimantaMonth !== rule.month) continue;
      if (i === lastMatch + 1) { lastMatch = i; continue; } // tithi spans two sunrises: keep the first day
      lastMatch = i;
      const target = rule.offset ? days[i + rule.offset] : d;
      if (!target) continue;
      let name = rule.name;
      if (rule.ekadashi) {
        const key = AMANTA_MONTHS[d.purnimantaMonthIndex] + "|" + (rule.paksha === "krishna" ? "k" : "s");
        name = ((ctx.ekadashiNames || {})[key] || "Ekadashi") + " Ekadashi";
      }
      target.festivals.push({ name, category: rule.category || "festival", anchor: rule.anchor || "sunrise" });
    }
  }
}

// solar (sankranti) events: the Sun's sidereal longitude crossing a multiple of
// 30 degrees. We find the exact instant and assign it to the local civil date
// that CONTAINS it (not the following day).
export function applySankranti(days, names, tz) {
  if (!days.length || !tz) return;
  const first = days[0], last = days[days.length - 1];
  const scanStart = new Date(zonedToUtc(first.year, first.month, first.day, 0, 0, tz).getTime() - 2 * DAY);
  const scanEnd = zonedToUtc(last.year, last.month, last.day + 1, 0, 0, tz).getTime() + 2 * DAY;
  const byISO = new Map();
  for (const d of days) byISO.set(d.iso, d);

  const step = 6 * 3600000;
  let t = scanStart.getTime();
  let prev = sunSignIndex(new Date(t));
  while (t < scanEnd) {
    const nt = t + step;
    const cur = sunSignIndex(new Date(nt));
    if (cur !== prev) {
      let lo = t, hi = nt;
      for (let k = 0; k < 46; k++) {
        const mid = (lo + hi) / 2;
        if (sunSignIndex(new Date(mid)) === prev) lo = mid; else hi = mid;
      }
      const instant = new Date((lo + hi) / 2);
      const to = (prev + 1) % 12;
      const d = byISO.get(localDateISO(instant, tz));
      if (d) {
        const label = (names && names[to]) || ("Sun enters " + RASHI_NAMES[to]);
        d.sankranti = { time: instant, intoSign: to };
        d.festivals.push({ name: label, category: "solar", time: fmtTime(instant, tz) });
      }
    }
    prev = cur; t = nt;
  }
}

// ---------------------------------------------------------------- samvats

export function samvat(days) {
  // Vikram & Shaka years pivot on Chaitra Shukla Pratipada (amanta new year).
  for (const d of days) {
    const y = d.year;
    // find, at most once per year represented in the range, the new-year day
    const cacheKey = y;
    let ny = samvat._cache && samvat._cache[cacheKey];
    if (!ny) {
      // scan Feb 25 .. Apr 30 for Shukla Pratipada of Chaitra
      let found = null;
      for (let off = 0; off < 70 && !found; off++) {
        const probe = new Date(Date.UTC(y, 1, 25 + off, 6, 0));
        const t = tithiIndex(probe);
        if (t === 1) found = new Date(Date.UTC(y, 1, 25 + off));
      }
      ny = found;
      samvat._cache = samvat._cache || {};
      samvat._cache[cacheKey] = ny;
    }
    const after = ny ? new Date(Date.UTC(d.year, d.month - 1, d.day)).getTime() >= ny.getTime() : d.month > 4;
    d.vikramSamvat = y + (after ? 57 : 56);
    d.shakaSamvat = y - (after ? 78 : 79);
  }
  return days;
}

// ------------------------------------------------------------------ kaal

export function kaalWindows(day, loc) {
  if (!day.sunrise || !day.sunset) return [];
  const sr = day.sunrise.getTime();
  const part = (day.sunset.getTime() - sr) / 8;
  const w = day.weekday;
  const mk = (seg) => ({
    start: fmtTime(new Date(sr + (seg - 1) * part), loc.tz),
    end: fmtTime(new Date(sr + seg * part), loc.tz),
  });
  return [
    { name: "Rahu Kaal", ...mk(RAHU_SEGMENT[w]) },
    { name: "Yamaganda", ...mk(YAMA_SEGMENT[w]) },
    { name: "Gulika Kaal", ...mk(GULIKA_SEGMENT[w]) },
  ];
}

// ------------------------------------------------------------- day detail

export function dayDetail(day, loc) {
  const tithiEnd = nextTithiEnd(day.sunrise);
  const nakEnd = nextNakshatraEnd(day.sunrise);
  const yogaEnd = nextYogaEnd(day.sunrise);
  return {
    tithiEnd, nakEnd, yogaEnd,
    tithiEndStr: fmtTime(tithiEnd, loc.tz),
    nakEndStr: fmtTime(nakEnd, loc.tz),
    yogaEndStr: fmtTime(yogaEnd, loc.tz),
    kaal: kaalWindows(day, loc),
  };
}
