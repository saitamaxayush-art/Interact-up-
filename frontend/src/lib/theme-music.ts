"use client";

// Erik Satie, Gymnopédie No. 1 (1888). The composition is in the public domain; this is our own
// simplified arrangement, played live on the synthesised piano, so no recording is involved.
import { audioRig, pianoNote } from "@/lib/sound";

type Note = { beat: number; midi: number; vol: number; length: number };

const BEAT = 0.8; // seconds; a slow three in a bar

// Right hand, bar by bar from bar 5: [beat within the bar, MIDI note, beats held].
const melody: [number, number, number][][] = [
  [[1, 78, 1], [2, 81, 1]],
  [[0, 79, 1], [1, 78, 1], [2, 73, 1]],
  [[0, 71, 1], [1, 73, 1], [2, 74, 1]],
  [[0, 69, 3]],
  [[0, 66, 12]],
  [],
  [],
  [],
  [[1, 78, 1], [2, 81, 1]],
  [[0, 79, 1], [1, 78, 1], [2, 73, 1]],
  [[0, 71, 1], [1, 73, 1], [2, 74, 1]],
  [[0, 69, 3]],
  [[0, 73, 3]],
  [[0, 78, 3]],
  [[0, 64, 9]],
  [],
  [],
];

function score(): { notes: Note[]; beats: number } {
  const notes: Note[] = [];
  const bars = 4 + melody.length;
  for (let bar = 0; bar < bars; bar++) {
    const start = bar * 3;
    // Left hand rocks between G major seventh and D major seventh.
    const [bass, chord] = bar % 2 === 0 ? [43, [59, 62, 66]] : [38, [57, 61, 66]];
    notes.push({ beat: start, midi: bass as number, vol: 0.075, length: 3.2 });
    for (const midi of chord as number[]) notes.push({ beat: start + 1, midi, vol: 0.028, length: 2.4 });
    for (const [at, midi, held] of melody[bar - 4] ?? []) {
      notes.push({ beat: start + at, midi, vol: 0.085, length: Math.min(6, held * BEAT + 1.4) });
    }
  }
  notes.sort((a, b) => a.beat - b.beat);
  return { notes, beats: bars * 3 };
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
