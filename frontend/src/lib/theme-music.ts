"use client";

// Bella Ciao, a traditional Italian folk song. The tune is in the public domain; this is our own
// gentle arrangement in B minor, played live on the synthesised piano, so no recording is involved.
import { audioRig, pianoNote } from "@/lib/sound";

type Note = { beat: number; midi: number; vol: number; length: number };

const BEAT = 0.5; // seconds; a light, walking 120 to the minute
const BAR = 4;

// Right hand, one row per bar: [beat within the bar, MIDI note, beats held].
// The first bar is only the three-note pickup, so the loop comes round naturally.
const melody: [number, number, number][][] = [
  [[2.5, 66, 0.5], [3, 71, 0.5], [3.5, 73, 0.5]],
  [[0, 74, 0.5], [0.5, 71, 2], [2.5, 66, 0.5], [3, 71, 0.5], [3.5, 73, 0.5]],
  [[0, 74, 0.5], [0.5, 71, 2], [2.5, 66, 0.5], [3, 71, 0.5], [3.5, 73, 0.5]],
  [[0, 74, 1], [1, 73, 0.5], [1.5, 71, 0.5], [2, 74, 1], [3, 73, 0.5], [3.5, 71, 0.5]],
  [[0, 78, 1], [1, 78, 1], [2, 78, 1], [3, 76, 0.5], [3.5, 78, 0.5]],
  [[0, 79, 0.5], [0.5, 79, 2], [2.5, 79, 0.5], [3, 78, 0.5], [3.5, 76, 0.5]],
  [[0, 79, 0.5], [0.5, 78, 2], [2.5, 78, 0.5], [3, 76, 0.5], [3.5, 74, 0.5]],
  [[0, 73, 1], [1, 78, 1], [2, 74, 1], [3, 73, 1]],
  [[0, 71, 3]],
];

// Left hand, one chord per bar: [bass, its fifth, chord].
const Bm: [number, number, number[]] = [47, 42, [59, 62, 66]];
const Em: [number, number, number[]] = [40, 47, [59, 64, 67]];
const Fs7: [number, number, number[]] = [42, 49, [58, 61, 64]];
const harmony = [Bm, Bm, Bm, Bm, Bm, Em, Bm, Fs7, Bm];

function score(): { notes: Note[]; beats: number } {
  const notes: Note[] = [];
  // Twice through: the second time the tune is answered quietly an octave higher.
  for (let pass = 0; pass < 2; pass++) {
    melody.forEach((line, bar) => {
      const start = (pass * melody.length + bar) * BAR;
      const [bass, fifth, chord] = harmony[bar];
      notes.push({ beat: start, midi: bass, vol: 0.065, length: 1.6 });
      notes.push({ beat: start + 2, midi: fifth, vol: 0.052, length: 1.4 });
      for (const at of [1, 3]) for (const midi of chord) notes.push({ beat: start + at, midi, vol: 0.022, length: 0.9 });
      for (const [at, midi, held] of line) {
        notes.push({ beat: start + at, midi, vol: 0.085, length: held * BEAT + 1 });
        if (pass === 1) notes.push({ beat: start + at, midi: midi + 12, vol: 0.026, length: held * BEAT + 0.8 });
      }
    });
  }
  notes.sort((a, b) => a.beat - b.beat);
  return { notes, beats: 2 * melody.length * BAR };
}

/** Starts the piece, looping, and returns a function that fades it out. `onNote` follows along. */
export function startTheme(onNote?: (midi: number) => void) {
  const rig = audioRig();
  if (!rig) return () => {};
  const { ctx } = rig;
  const { notes, beats } = score();
  const bus = ctx.createGain();
  const room = ctx.createGain();
  bus.gain.setValueAtTime(0.0001, ctx.currentTime);
  bus.gain.exponentialRampToValueAtTime(1, ctx.currentTime + 0.6);
  room.gain.value = 0.7;
  bus.connect(rig.dry);
  bus.connect(room).connect(rig.wet);

  let origin = ctx.currentTime + 0.15;
  let next = 0;
  const timers = new Set<number>();
  const schedule = () => {
    // Look a little ahead so timing stays steady even if the page is busy.
    while (origin + notes[next].beat * BEAT < ctx.currentTime + 0.4) {
      const n = notes[next];
      const at = origin + n.beat * BEAT;
      if (at >= ctx.currentTime - 0.05) {
        pianoNote(n.midi, { at, vol: n.vol, length: n.length, bus });
        if (onNote && n.vol > 0.05) {
          const timer = window.setTimeout(() => {
            timers.delete(timer);
            onNote(n.midi);
          }, Math.max(0, (at - ctx.currentTime) * 1000));
          timers.add(timer);
        }
      }
      next += 1;
      if (next >= notes.length) {
        next = 0;
        origin += beats * BEAT;
      }
    }
  };
  schedule();
  const loop = window.setInterval(schedule, 100);

  return () => {
    window.clearInterval(loop);
    timers.forEach((t) => window.clearTimeout(t));
    bus.gain.cancelScheduledValues(ctx.currentTime);
    bus.gain.setTargetAtTime(0.0001, ctx.currentTime, 0.12);
    window.setTimeout(() => {
      bus.disconnect();
      room.disconnect();
    }, 900);
  };
}
