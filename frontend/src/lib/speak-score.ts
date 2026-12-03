import type { SpeakAttempt, SpeakMetrics } from "@/lib/types";

const clamp = (v: number, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));

export const FILLER_RE = /\b(um+|uh+|erm+|hmm+|like|basically|actually|literally|you know|i mean|kind of|sort of)\b/gi;

export function countFillers(text: string) {
  return (text.match(FILLER_RE) ?? []).length;
}

export type Breakdown = { key: string; label: string; value: number; note: string }[];

/** Rule-based scoring. Transparent on purpose: each part is shown to the speaker. */
export function scoreAttempt(m: SpeakMetrics): { score: number; parts: Breakdown; tip: string } {
  const parts: Breakdown = [];
  const speaking = clamp(m.speakingRatio / 0.7);
  parts.push({
    key: "speaking",
    label: "Speaking time",
    value: speaking,
    note: `You were talking for about ${Math.round(m.speakingRatio * m.durationS)} of ${Math.round(m.durationS)} seconds.`,
  });
  const pauseScore = clamp(1 - Math.max(0, m.longestPauseS - 1.5) / 4) * clamp(1 - Math.max(0, m.pauses - 2) * 0.15);
  parts.push({
    key: "pauses",
    label: "Pauses",
    value: pauseScore,
    note:
      m.pauses === 0
        ? "No long pauses. A short pause after a point can help, so don't fear silence."
        : `${m.pauses} pause${m.pauses > 1 ? "s" : ""} over 1.2 seconds. Longest: ${m.longestPauseS.toFixed(1)} seconds.`,
  });
  parts.push({
    key: "steady",
    label: "Steady volume",
    value: clamp(m.steadiness),
    note: m.steadiness > 0.7 ? "Your volume stayed even." : "Your volume rose and fell a lot. Aim for a steady, slightly louder level.",
  });
  if (m.fillers !== null && m.words !== null) {
    const perMin = m.fillers / (m.durationS / 60);
    const fillerScore = clamp(1 - perMin / 12);
    parts.push({
      key: "fillers",
      label: "Filler words",
      value: fillerScore,
      note: m.fillers === 0 ? "No filler words caught." : `${m.fillers} filler word${m.fillers > 1 ? "s" : ""} like "um" or "basically".`,
    });
  }
  if (m.wpm !== null && m.words !== null && m.words > 5) {
    const w = m.wpm;
    const pace = w >= 110 && w <= 165 ? 1 : w < 110 ? clamp(w / 110) : clamp(1 - (w - 165) / 80);
    parts.push({
      key: "pace",
      label: "Pace",
      value: pace,
      note: `About ${Math.round(w)} words a minute. Comfortable listening is roughly 110 to 165.`,
    });
  }
  const weights: Record<string, number> = { speaking: 0.35, pauses: 0.2, steady: 0.15, fillers: 0.15, pace: 0.15 };
  const total = parts.reduce((s, p) => s + weights[p.key], 0);
  const score = Math.round((parts.reduce((s, p) => s + p.value * weights[p.key], 0) / total) * 100);
  const weakest = [...parts].sort((a, b) => a.value - b.value)[0];
  const tips: Record<string, string> = {
    speaking: "Next time, keep talking even if you lose the thread. Repeat your last point in new words until the next idea arrives.",
    pauses: "When you get stuck, say your structure out loud: 'There are two reasons.' It buys time without dead air.",
    steady: "Pick a spot at the back of the room and speak to it. It keeps your volume up to the last word.",
    fillers: "Swap 'um' for a silent breath. A one-second pause sounds confident; a filler sounds unsure.",
    pace: "Slow down on the first and last sentence. They are the ones people remember.",
  };
  return { score, parts, tip: tips[weakest?.key ?? "speaking"] };
}

export function timerOnlyScore(answers: number[]) {
  // answers are 1..5 self-ratings
  const avg = answers.reduce((a, b) => a + b, 0) / Math.max(1, answers.length);
  return Math.round(((avg - 1) / 4) * 100);
}

const KEY = "iu-attempts";

export function loadAttempts(): SpeakAttempt[] {
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? "[]") as SpeakAttempt[];
  } catch {
    return [];
  }
}

export function saveAttempt(a: SpeakAttempt) {
  try {
    const all = [a, ...loadAttempts()].slice(0, 30);
    localStorage.setItem(KEY, JSON.stringify(all));
  } catch {
    /* storage unavailable: the scorecard still shows */
  }
}
