// instruments.js — the sound of the music bed.
//
// raga.js decides *what* is played (which raga, which tala, which tempo, which
// swara on which matra); this file is the voice: four instruments, any one of
// them or several together over one session, plus the scheduler that keeps them
// fed one tala cycle ahead of the clock, so nothing depends on a timer being
// punctual. It also answers the player's questions about what it is playing
// (musicInfo), which is what the controls and the line under them are built on.
//
// Everything is synthesised with Web Audio — no assets, no network, no
// generation step. A plucked string is decaying partials under a low-pass that
// sweeps shut as the note dies, with an optional pitch pull (a meend) and an
// optional buzz on the overtones (the tanpura's jvari). A bell is a handful of
// inharmonic partials each with its own decay. The flute is a triangle with a
// slow attack, breath vibrato and a slide in or out of the note. A small
// convolution reverb stands in for the sympathetic strings and the room.
//
// (The textbook plucked-string model — a noise burst round a feedback delay —
// was tried first and abandoned: inside Web Audio's render-quantum cycle
// boundary its loop gain drifts above 1 and the note explodes within seconds.
// There are no feedback loops here.)
import { createParts, createSession, swaraFreq, describe, PRAHAR_NAMES } from "./raga.js";

export const INSTRUMENTS = [
  { id: "none", name: "No music" },
  { id: "tanpura", name: "Tanpura" },
  { id: "sitar", name: "Sitar" },
  { id: "bells", name: "Temple bells" },
  { id: "flute", name: "Bansuri flute" },
];

const PARTIALS = [[1, 1], [2, 0.5], [3, 0.26], [4.02, 0.14], [5.4, 0.07]];

// --------------------------------------------------------------- the room
// A decaying noise tail, low-passed as it dies: the strings ring against each
// other and the bells hang in a stone room rather than in a vacuum.
function reverbIR(ac, seconds = 2.6) {
  const len = Math.floor(ac.sampleRate * seconds);
  const buf = ac.createBuffer(2, len, ac.sampleRate);
  for (let c = 0; c < 2; c++) {
    const ch = buf.getChannelData(c);
    let last = 0;
    for (let i = 0; i < len; i++) {
      const decay = Math.pow(1 - i / len, 2.7);
      const noise = (Math.random() * 2 - 1) * decay;
      last = last * 0.62 + noise * 0.38;      // a gentle low-pass
      ch[i] = last * 0.8;
    }
  }
  return buf;
}

// What the instruments connect to. The caller owns the node feeding the
// speakers; this adds the room send under it.
export function createBus(ac, out) {
  const bus = ac.createGain();
  const dry = ac.createGain();
  dry.gain.value = 1;
  const send = ac.createGain();
  send.gain.value = 0.3;
  const verb = ac.createConvolver();
  verb.buffer = reverbIR(ac);
  const wet = ac.createGain();
  wet.gain.value = 0.55;
  bus.connect(dry); dry.connect(out);
  bus.connect(send); send.connect(verb); verb.connect(wet); wet.connect(out);
  return bus;
}

// ------------------------------------------------------------ the voices
// A plucked string. glideTo pulls the pitch of the whole string up to another
// swara while it rings (a meend); jvari adds the buzz the overtones take on over
// a tanpura's bridge.
function pluck(ac, dest, freq, at, gain, tone, dur, opts = {}) {
  const { glideTo = 0, jvari = false } = opts;
  const body = ac.createGain();
  body.gain.setValueAtTime(0, at);
  body.gain.linearRampToValueAtTime(gain, at + 0.007);
  body.gain.exponentialRampToValueAtTime(0.0002, at + dur);
  const lp = ac.createBiquadFilter();
  lp.type = "lowpass";
  lp.frequency.setValueAtTime(tone, at);
  lp.frequency.exponentialRampToValueAtTime(Math.max(320, tone * 0.22), at + dur * 0.75);
  lp.Q.value = 0.6;
  body.connect(lp);
  lp.connect(dest);

  let lfo = null, lfoGain = null;
  if (jvari) {
    // the jvari: the string buzzes over the bridge, so the overtones wobble fast
    lfo = ac.createOscillator();
    lfo.frequency.value = 27;
    lfoGain = ac.createGain();
    lfoGain.gain.value = 0.22;
    lfo.connect(lfoGain);
    lfo.start(at);
    lfo.stop(at + dur + 0.05);
  }

  PARTIALS.forEach(([mult, amp], k) => {
    const o = ac.createOscillator();
    o.type = k === 0 ? "sawtooth" : "sine";
    o.frequency.setValueAtTime(freq * mult, at);
    if (glideTo) o.frequency.exponentialRampToValueAtTime(glideTo * mult, at + Math.max(0.18, dur * 0.5));
    o.detune.value = (Math.random() - 0.5) * 7;
    const g = ac.createGain();
    g.gain.value = amp * 0.7;
    if (lfoGain && k >= 2) lfoGain.connect(g.gain);
    o.connect(g);
    g.connect(body);
    o.start(at);
    o.stop(at + dur + 0.05);
  });
  // The nodes are dropped once the note has rung out — measured on the audio
  // clock, not on this call: the scheduler works cycles ahead of the clock, so a
  // timer started now would disconnect a note that has not been heard yet.
  reap(ac, at + dur + 0.4, [body, lp, lfo, lfoGain]);
}

// Drop these nodes a little after `until` seconds on the audio clock. Offline
// rendering runs as fast as it can, so the delay is right in the live graph and
// at least as long as the render anywhere else.
function reap(ac, until, nodes) {
  const wait = Math.max(0, (until - (ac.currentTime || 0)) * 1000);
  setTimeout(() => {
    for (const node of nodes) {
      if (!node) continue;
      try { node.disconnect(); } catch (e) { /* already gone */ }
    }
  }, wait);
}

// A struck bell: a few inharmonic partials, each with its own decay.
function bell(ac, dest, freq, at, gain) {
  const out = ac.createGain();
  out.gain.value = gain;
  out.connect(dest);
  for (const [mult, amp] of [[1, 1], [2.01, 0.42], [2.98, 0.2], [4.21, 0.1]]) {
    const o = ac.createOscillator();
    o.type = "sine";
    o.frequency.value = freq * mult;
    const g = ac.createGain();
    const decay = 2.6 / mult;
    g.gain.setValueAtTime(0, at);
    g.gain.linearRampToValueAtTime(amp, at + 0.014);
    g.gain.exponentialRampToValueAtTime(0.0001, at + decay);
    o.connect(g);
    g.connect(out);
    o.start(at);
    o.stop(at + decay + 0.05);
  }
  reap(ac, at + 3.2, [out]);
}

// A soft breathy flute note: triangle body, slow attack, gentle vibrato, and an
// optional slide up into the note from a neighbouring swara.
function fluteNote(ac, dest, freq, at, dur, gain, fromFreq = 0) {
  const o = ac.createOscillator();
  o.type = "triangle";
  if (fromFreq) {
    o.frequency.setValueAtTime(fromFreq, at);
    o.frequency.exponentialRampToValueAtTime(freq, at + Math.min(0.5, dur * 0.45));
  } else {
    o.frequency.setValueAtTime(freq * 0.994, at);
    o.frequency.linearRampToValueAtTime(freq, at + Math.min(0.6, dur * 0.4));
  }
  const vib = ac.createOscillator();
  vib.frequency.value = 5.1;
  const vibGain = ac.createGain();
  vibGain.gain.value = freq * 0.005;
  vib.connect(vibGain);
  vibGain.connect(o.frequency);
  const lp = ac.createBiquadFilter();
  lp.type = "lowpass";
  lp.frequency.value = 2100;
  const g = ac.createGain();
  g.gain.setValueAtTime(0, at);
  g.gain.linearRampToValueAtTime(gain, at + 0.4);
  g.gain.setValueAtTime(gain, at + Math.max(0.45, dur - 0.55));
  g.gain.linearRampToValueAtTime(0, at + dur);
  o.connect(lp);
  lp.connect(g);
  g.connect(dest);
  o.start(at);
  o.stop(at + dur + 0.05);
  vib.start(at);
  vib.stop(at + dur + 0.05);
}

// ------------------------------------------------------------ the scheduler
// One cycle's events, sounded at `t0` (seconds on the AudioContext clock).
export function voiceEvents(ac, dest, session, events, t0) {
  for (const ev of events) {
    const f = swaraFreq(session, ev.v);
    const at = t0 + ev.t;
    if (ev.kind === "bell") {
      bell(ac, dest, f, at, ev.gain);
    } else if (ev.kind === "flute") {
      fluteNote(ac, dest, f, at, ev.dur, ev.gain, ev.glideFrom === undefined ? 0 : swaraFreq(session, ev.glideFrom));
    } else if (ev.kind === "chikari") {
      pluck(ac, dest, f, at, ev.gain, ev.tone || 5200, 0.55, {});
    } else {
      pluck(ac, dest, f, at, ev.gain, ev.tone || 3200, ev.dur || 1.6, {
        glideTo: ev.glideTo === undefined ? 0 : swaraFreq(session, ev.glideTo),
        jvari: !!ev.jvari,
      });
    }
  }
}

// The live bed: one or several instruments over one shared session — the same
// raga, the same tala, the same tempo — built one cycle, sounded, then the next,
// keeping two cycles of lead on the clock. Everything the caller has to do to
// silence it is fade the gain it was handed.
export function createEnsemble(ids, ac, dest, opts = {}) {
  const list = (Array.isArray(ids) ? ids : [ids])
    .filter((id) => INSTRUMENTS.some((i) => i.id === id && i.id !== "none"));
  if (!list.length) return null;
  const { session, parts } = createParts(list, opts);
  const bus = createBus(ac, dest);
  const t0 = ac.currentTime + 0.25;
  const cycle = session.cycle;
  let k = 0;
  let timer = 0;

  function tick() {
    const horizon = ac.currentTime + Math.max(3, cycle * 1.6);
    while (t0 + k * cycle < horizon) {
      for (const { part } of parts) voiceEvents(ac, bus, session, part.events(k), t0 + k * cycle);
      k++;
    }
  }

  tick();
  timer = setInterval(tick, 500);
  return {
    ids: list,
    session,
    // the audio-clock moment the performance's first sam fell on — everything
    // the picture does on the beat is measured from here
    t0,
    get summary() { return describe(session); },
    stop() {
      clearInterval(timer);
      // notes already scheduled ring out on their own; the caller fades the master
    },
  };
}

// Everything the player needs to say what it is playing and to keep its controls
// honest: which raga the hour and the chapter chose (or the one the listener
// named), the tala, the season, the tempo and where that tempo came from.
export function musicInfo(ids, opts = {}) {
  const list = (Array.isArray(ids) ? ids : [ids]).filter((id) => id && id !== "none");
  if (!list.length) return null;
  try {
    const session = createSession({ ...opts, instrument: list.join("+") });
    const { raga } = session;
    return {
      ids: list,
      session,
      summary: describe(session),
      ragaId: raga.id,
      ragaName: raga.name,
      rasa: raga.rasa,
      prahar: session.prahar,
      praharName: PRAHAR_NAMES[session.prahar] || "",
      // when the raga itself belongs, rather than when we happen to be
      hours: raga.prahar.length >= 8 ? "any hour" : raga.prahar.map((p) => PRAHAR_NAMES[p]).join(" & "),
      season: session.season,
      seasonMatch: !!(raga.seasons && raga.seasons.includes(session.seasonId)),
      tala: session.tala.name,
      bpm: session.bpm,
      autoBpm: session.autoBpm,
      ragaChosen: session.ragaChosen,
      bpmChosen: session.bpmChosen,
    };
  } catch (e) {
    console.warn("music: could not describe the session", e);
    return null;
  }
}

