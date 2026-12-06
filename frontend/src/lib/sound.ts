// Every effect is synthesised with the Web Audio API, so there are no audio files to download.
// The palette is warm and wooden (marimba notes, soft pops, paper air) through a small room reverb.
// Sounds answer something the visitor did, or mark a rare moment. Nothing fires per letter.
// Sound is on from the first visit. The visitor can switch it off, and the choice is remembered on this device.
// Browsers only let audio out after the visitor first interacts with the page, so it begins at that moment.

export type SoundName = "click" | "pop" | "drop" | "thud" | "note" | "whoosh" | "curtain" | "reveal" | "stretch" | "flick" | "chime" | "stamp" | "bell" | "launch" | "open" | "door" | "deal" | "count" | "toggle" | "letter";

const KEY = "iu-sound";
const EVENT = "iu:sound";

type Rig = { ctx: AudioContext; dry: GainNode; wet: GainNode; noise: AudioBuffer };

let rig: Rig | null = null;
let micOpen = false;

/** While a microphone is listening every effect stays quiet, so the site never hears itself. */
export function setMicOpen(open: boolean) {
  micOpen = open;
  window.dispatchEvent(new Event(EVENT));
}

export function micIsOpen() {
  return micOpen;
}
const lastPlayed: Partial<Record<SoundName, number>> = {};
const gaps: Partial<Record<SoundName, number>> = { click: 60, pop: 90, thud: 160, note: 140, flick: 90, door: 650, open: 120, curtain: 400, reveal: 400, whoosh: 300, stretch: 500, letter: 20 };

// C major pentatonic, so any two notes that overlap still agree.
const scale = [392, 440, 523.25, 587.33, 659.25, 783.99, 880, 1046.5];
// The same scale carried two notes higher, so the opening's ten letters climb without repeating.
const climb = [...scale, 1174.66, 1318.51];

export function soundEnabled() {
  try {
    return localStorage.getItem(KEY) !== "off";
  } catch {
    return true;
  }
}

/**
 * For moments that happen before the visitor has interacted (the opening). Plays only if sound is
 * on and the browser already lets this site make sound; otherwise stays silent and queues nothing.
 */
export function playIfAudible(name: SoundName, step = 0) {
  if (typeof window === "undefined" || micOpen || !soundEnabled()) return;
  const r = audio();
  if (r?.ctx.state === "running") play(name, 1, true, step);
}

/** Start the audio engine ahead of a moment that will need it, if sound is on. It may take a beat to wake. */
export function warmSound() {
  if (typeof window !== "undefined" && !micOpen && soundEnabled()) audio();
}

/** True only when sound is switched on and the browser is really letting it out. */
export function soundLive() {
  return soundEnabled() && rig?.ctx.state === "running";
}

/**
 * Browsers hold audio back until the visitor interacts with each newly loaded page. Call this from
 * any gesture so a remembered "on" starts working at once.
 */
export function unlockSound() {
  if (soundEnabled() && !micOpen) audio();
}

/** True when the engine can make sound right now. */
export function soundRunning() {
  return rig?.ctx.state === "running";
}

export function setSoundEnabled(on: boolean) {
  try {
    localStorage.setItem(KEY, on ? "on" : "off");
  } catch {
    /* storage unavailable: the choice lasts until reload */
  }
  window.dispatchEvent(new Event(EVENT));
  if (on) play("chime", 1, true);
}

export function subscribeSound(cb: () => void) {
  window.addEventListener(EVENT, cb);
  window.addEventListener("storage", cb);
  return () => {
    window.removeEventListener(EVENT, cb);
    window.removeEventListener("storage", cb);
  };
}

/** Deterministic noise, used for air, paper and the reverb tail. */
function noiseBuffer(ctx: AudioContext, seconds: number, decay: number) {
  const buf = ctx.createBuffer(2, Math.floor(ctx.sampleRate * seconds), ctx.sampleRate);
  for (let ch = 0; ch < 2; ch++) {
    const data = buf.getChannelData(ch);
    let seed = 7 + ch * 31;
    for (let i = 0; i < data.length; i++) {
      seed = (seed * 16807) % 2147483647;
      data[i] = ((seed / 2147483647) * 2 - 1) * (decay ? Math.pow(1 - i / data.length, decay) : 1);
    }
  }
  return buf;
}

function audio(): Rig | null {
  if (!rig) {
    if (typeof AudioContext === "undefined") return null;
    const ctx = new AudioContext();
    const limiter = ctx.createDynamicsCompressor();
    limiter.threshold.value = -18;
    limiter.ratio.value = 6;
    const master = ctx.createGain();
    master.gain.value = 0.8;
    const warm = ctx.createBiquadFilter();
    warm.type = "lowpass";
    warm.frequency.value = 7200;
    limiter.connect(warm).connect(master).connect(ctx.destination);
    const dry = ctx.createGain();
    const wet = ctx.createGain();
    const room = ctx.createConvolver();
    room.buffer = noiseBuffer(ctx, 1.1, 3.2);
    const level = ctx.createGain();
    level.gain.value = 0.32;
    dry.connect(limiter);
    wet.connect(room).connect(level).connect(limiter);
    rig = { ctx, dry, wet, noise: noiseBuffer(ctx, 2, 0) };
    ctx.addEventListener("statechange", () => window.dispatchEvent(new Event(EVENT)));
    // Coming back to the tab, or the system pausing audio for a call, should not leave the site mute.
    document.addEventListener("visibilitychange", () => {
      if (!document.hidden && soundEnabled() && ctx.state !== "running" && ctx.state !== "closed") void ctx.resume();
    });
  }
  // Not just "suspended": iOS also parks audio as "interrupted" after a call or an app switch.
  if (rig.ctx.state !== "running" && rig.ctx.state !== "closed") void rig.ctx.resume();
  return rig;
}

type ToneOpts = { to?: number; dur: number; vol: number; type?: OscillatorType; delay?: number; attack?: number; space?: number };

function tone(r: Rig, from: number, { to = from, dur, vol, type = "sine", delay = 0, attack = 0.006, space = 0.3 }: ToneOpts) {
  const t = r.ctx.currentTime + delay;
  const o = r.ctx.createOscillator();
  const g = r.ctx.createGain();
  const send = r.ctx.createGain();
  o.type = type;
  o.frequency.setValueAtTime(from, t);
  o.frequency.exponentialRampToValueAtTime(Math.max(30, to), t + dur);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vol, t + attack);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  send.gain.value = space;
  o.connect(g);
  g.connect(r.dry);
  g.connect(send).connect(r.wet);
  o.start(t);
  o.stop(t + dur + 0.02);
}

type AirOpts = { from: number; to: number; dur: number; vol: number; q?: number; delay?: number; type?: BiquadFilterType; peak?: number; space?: number };

function air(r: Rig, { from, to, dur, vol, q = 0.8, delay = 0, type = "bandpass", peak = 0.35, space = 0.4 }: AirOpts) {
  const t = r.ctx.currentTime + delay;
  const s = r.ctx.createBufferSource();
  const f = r.ctx.createBiquadFilter();
  const g = r.ctx.createGain();
  const send = r.ctx.createGain();
  s.buffer = r.noise;
  f.type = type;
  f.Q.value = q;
  f.frequency.setValueAtTime(from, t);
  f.frequency.exponentialRampToValueAtTime(to, t + dur);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vol, t + Math.max(0.004, dur * peak));
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  send.gain.value = space;
  s.connect(f).connect(g);
  g.connect(r.dry);
  g.connect(send).connect(r.wet);
  s.start(t, 0.05, dur + 0.05);
}

/** A struck wooden bar: fundamental plus a short bright overtone. */
function marimba(r: Rig, freq: number, vol: number, delay = 0, dur = 0.55) {
  tone(r, freq, { dur, vol, delay, space: 0.6 });
  tone(r, freq * 3.93, { dur: dur * 0.18, vol: vol * 0.22, delay, space: 0.3 });
  air(r, { from: 2400, to: 1800, dur: 0.018, vol: vol * 0.35, delay, peak: 0.15 });
}

/** Play one effect. `strength` (0..1) scales loudness; `step` picks a note for "note". */
export function play(name: SoundName, strength = 1, force = false, step = 0) {
  if (typeof window === "undefined" || (!force && (micOpen || !soundEnabled()))) return;
  const now = performance.now();
  if (now - (lastPlayed[name] ?? 0) < (gaps[name] ?? 40)) return;
  const r = audio();
  if (!r) return;
  if (r.ctx.state === "running") {
    lastPlayed[name] = now;
    voice(r, name, strength, step);
    return;
  }
  // Not running yet (a fresh page, or the browser is still waking it). Waiting for it, instead of
  // scheduling into a stopped clock, means the sound lands once it is live and never bursts out later.
  // If the browser refuses (no gesture yet) this stays silent and queues nothing.
  const woke = r.ctx.resume();
  void Promise.race([woke, new Promise((res) => setTimeout(res, 400))]).then(() => {
    if (r.ctx.state === "running" && (force || (!micOpen && soundEnabled())) && performance.now() - (lastPlayed[name] ?? 0) >= (gaps[name] ?? 40)) {
      lastPlayed[name] = performance.now();
      voice(r, name, strength, step);
    }
  }).catch(() => {});
}

function voice(r: Rig, name: SoundName, strength: number, step: number) {
  const v = Math.max(0.1, Math.min(1, strength));
  switch (name) {
    case "click": // soft wooden tap
      tone(r, 330, { to: 210, dur: 0.07, vol: 0.12 * v, space: 0.15 });
      air(r, { from: 1700, to: 1100, dur: 0.025, vol: 0.06 * v, q: 1.6, peak: 0.1, space: 0.1 });
      break;
    case "pop": // round water-drop pop
      tone(r, 300, { to: 640, dur: 0.11, vol: 0.14 * v });
      break;
    case "drop":
      tone(r, 360, { to: 180, dur: 0.16, vol: 0.12 * v });
      break;
    case "thud":
      tone(r, 120, { to: 52, dur: 0.16, vol: 0.2 * v, space: 0.2 });
      air(r, { from: 320, to: 110, dur: 0.1, vol: 0.07 * v, type: "lowpass", peak: 0.1 });
      break;
    case "note":
      marimba(r, scale[((step % scale.length) + scale.length) % scale.length], 0.13 * v);
      break;
    case "flick": // a card leaving the deck
      air(r, { from: 900, to: 3600, dur: 0.14, vol: 0.09 * v, q: 1.1, peak: 0.3, space: 0.2 });
      marimba(r, 659.25, 0.05 * v, 0.07, 0.3);
      break;
    case "whoosh":
      air(r, { from: 220, to: 1500, dur: 0.5, vol: 0.11 * v, q: 0.7, peak: 0.55 });
      break;
    case "curtain": // heavy cloth falling, then it lands
      air(r, { from: 1300, to: 180, dur: 0.55, vol: 0.14 * v, type: "lowpass", peak: 0.45 });
      tone(r, 92, { to: 55, dur: 0.22, vol: 0.14 * v, delay: 0.42 });
      break;
    case "reveal": // cloth lifting onto the new page
      air(r, { from: 240, to: 1900, dur: 0.55, vol: 0.09 * v, q: 0.6, peak: 0.5 });
      marimba(r, 523.25, 0.08 * v, 0.14);
      marimba(r, 783.99, 0.08 * v, 0.24);
      break;
    case "stretch": // elastic cord pulled and let go
      tone(r, 140, { to: 330, dur: 0.14, vol: 0.09 * v, type: "triangle" });
      tone(r, 330, { to: 190, dur: 0.24, vol: 0.08 * v, type: "triangle", delay: 0.12 });
      break;
    case "stamp":
      tone(r, 110, { to: 48, dur: 0.2, vol: 0.24 * v, space: 0.35 });
      air(r, { from: 1500, to: 400, dur: 0.07, vol: 0.11 * v, peak: 0.08 });
      break;
    case "bell":
      tone(r, 1318.5, { dur: 0.9, vol: 0.07 * v, space: 0.8 });
      tone(r, 2637, { dur: 0.35, vol: 0.02 * v, space: 0.8 });
      break;
    case "launch":
      air(r, { from: 110, to: 1100, dur: 1.2, vol: 0.18 * v, type: "lowpass", peak: 0.55 });
      tone(r, 70, { to: 300, dur: 1.1, vol: 0.06 * v, type: "triangle", attack: 0.3 });
      break;
    case "open": // paper unfolding, answered by a rising pair
      air(r, { from: 700, to: 2600, dur: 0.18, vol: 0.05 * v, q: 0.9, peak: 0.4 });
      marimba(r, 440, 0.07 * v, 0.02, 0.35);
      marimba(r, 659.25, 0.07 * v, 0.1, 0.45);
      break;
    case "door": // curtains brushing apart
      air(r, { from: 380, to: 1200, dur: 0.42, vol: 0.05 * v, q: 0.7, peak: 0.5, space: 0.6 });
      marimba(r, scale[((step % scale.length) + scale.length) % scale.length], 0.045 * v, 0.1, 0.5);
      break;
    case "deal": // a hand of photos fanned out
      for (let i = 0; i < 6; i++) {
        air(r, { from: 1100 + i * 160, to: 3200, dur: 0.09, vol: 0.06 * v, q: 1.2, delay: i * 0.045, peak: 0.25, space: 0.2 });
      }
      marimba(r, 783.99, 0.06 * v, 0.3, 0.4);
      break;
    case "count":
      marimba(r, step === 0 ? 783.99 : 523.25, 0.12 * v, 0, 0.35);
      break;
    case "toggle": // two-note switch
      marimba(r, 523.25, 0.07 * v, 0, 0.25);
      marimba(r, 698.46, 0.07 * v, 0.07, 0.3);
      break;
    case "letter": { // a soft marimba pop that climbs with each letter, with a sparkle on the last
      const f = climb[Math.min(climb.length - 1, Math.max(0, step))];
      marimba(r, f, 0.1 * v, 0, 0.45);
      tone(r, f * 0.5, { to: f * 0.75, dur: 0.09, vol: 0.05 * v, space: 0.2 });
      if (step >= climb.length - 1) {
        tone(r, f * 2, { dur: 0.7, vol: 0.03 * v, delay: 0.06, space: 0.8 });
        tone(r, f * 3, { dur: 0.45, vol: 0.015 * v, delay: 0.1, space: 0.8 });
      }
      break;
    }
    case "chime":
      [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => marimba(r, f, 0.11 * v, i * 0.085, 0.7));
      break;
  }
}

/** The shared audio context, for players that schedule their own notes. */
export function audioRig() {
  return audio();
}

export const midiToHz = (midi: number) => 440 * Math.pow(2, (midi - 69) / 12);

/**
 * A soft synthesised piano string: a hammer tick, a fundamental with two quieter overtones that
 * die faster, and a long tail into the room. `bus` lets a player fade its own notes out together.
 */
export function pianoNote(midi: number, { at, vol = 0.1, length = 2.4, bus }: { at?: number; vol?: number; length?: number; bus?: GainNode } = {}) {
  const r = audio();
  if (!r) return;
  const t = at ?? r.ctx.currentTime;
  const hz = midiToHz(midi);
  const body = r.ctx.createGain();
  const tone_ = r.ctx.createBiquadFilter();
  tone_.type = "lowpass";
  tone_.frequency.setValueAtTime(Math.min(6500, hz * 7), t);
  tone_.frequency.exponentialRampToValueAtTime(Math.max(300, hz * 2), t + length * 0.6);
  tone_.connect(body);
  if (bus) body.connect(bus);
  else {
    body.connect(r.dry);
    const send = r.ctx.createGain();
    send.gain.value = 0.55;
    body.connect(send).connect(r.wet);
  }
  [
    [1, 1, 1],
    [2.002, 0.36, 0.55],
    [3.006, 0.13, 0.32],
  ].forEach(([ratio, level, life]) => {
    const o = r.ctx.createOscillator();
    const g = r.ctx.createGain();
    o.type = ratio === 1 ? "triangle" : "sine";
    o.frequency.value = hz * ratio;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol * level, t + 0.008);
    g.gain.exponentialRampToValueAtTime(vol * level * 0.35, t + 0.18);
    g.gain.exponentialRampToValueAtTime(0.0001, t + length * life);
    o.connect(g).connect(tone_);
    o.start(t);
    o.stop(t + length * life + 0.05);
  });
}
