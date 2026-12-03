// Die-cut sticker props drawn for InteractUp's world: mics, name badges, cue cards, tickets.
// They play the role SweetTape's tape rolls play: physical objects that get thrown around the page.
import { useId } from "react";

type StickerProps = {
  className?: string;
  bg?: string;
  fg?: string;
  label?: string;
  title?: string;
};

const EDGE = "#fffdf6";

function Ring({ id, text, r, fg, size = 11 }: { id: string; text: string; r: number; fg: string; size?: number }) {
  return (
    <>
      <defs>
        <path id={id} d={`M100,100 m-${r},0 a${r},${r} 0 1,1 ${r * 2},0 a${r},${r} 0 1,1 -${r * 2},0`} />
      </defs>
      <text fill={fg} fontSize={size} fontWeight={800} letterSpacing={2.2} style={{ fontFamily: "var(--font-bricolage)" }}>
        <textPath href={`#${id}`}>{text}</textPath>
      </text>
    </>
  );
}

export function MicSticker({ className, bg = "#e3242b", fg = "#fff5da", label = "SPEAK BOOTH  •  30 SECONDS  •  NO ACCOUNT  •  ", title }: StickerProps) {
  const id = useId();
  return (
    <svg viewBox="0 0 200 200" className={className} role={title ? "img" : undefined} aria-hidden={title ? undefined : true} aria-label={title}>
      <circle cx="100" cy="100" r="98" fill={EDGE} />
      <circle cx="100" cy="100" r="90" fill={bg} />
      <circle cx="100" cy="100" r="58" fill="none" stroke={fg} strokeWidth="2" strokeDasharray="3 5" />
      <Ring id={`${id}r`} text={label} r={72} fg={fg} />
      <g transform="translate(100 98)" fill={fg}>
        <rect x="-15" y="-38" width="30" height="46" rx="15" />
        <path d="M-26 -4 a26 26 0 0 0 52 0" fill="none" stroke={fg} strokeWidth="6" strokeLinecap="round" />
        <rect x="-3" y="20" width="6" height="16" />
        <rect x="-16" y="34" width="32" height="6" rx="2" />
        <path d="M-9 -28 h18 M-9 -20 h18 M-9 -12 h18" stroke={bg} strokeWidth="3" strokeLinecap="round" />
      </g>
    </svg>
  );
}

export function NameBadge({ className, bg = "#e3242b", fg = "#fff5da", label = "First talk", title }: StickerProps) {
  return (
    <svg viewBox="0 0 240 170" className={className} role={title ? "img" : undefined} aria-hidden={title ? undefined : true} aria-label={title}>
      <rect x="2" y="2" width="236" height="166" rx="18" fill={EDGE} />
      <rect x="10" y="10" width="220" height="150" rx="12" fill={bg} />
      <text x="120" y="50" textAnchor="middle" fill={fg} fontSize="36" fontWeight="800" style={{ fontFamily: "var(--font-bricolage)", fontVariationSettings: '"wdth" 75' }}>
        HELLO
      </text>
      <text x="120" y="70" textAnchor="middle" fill={fg} fontSize="12" fontWeight="700" letterSpacing="2" style={{ fontFamily: "var(--font-bricolage)" }}>
        I&apos;M ON STAGE FOR MY
      </text>
      <rect x="22" y="82" width="196" height="64" rx="6" fill="#fffdf6" />
      <text x="120" y="126" textAnchor="middle" fill="#1b1714" fontSize="30" style={{ fontFamily: "var(--font-gochi)" }}>
        {label}
      </text>
    </svg>
  );
}

export function CueCard({ className, bg = "#fffdf6", fg = "#1b1714", label = "Breathe. Smile. Start.", title }: StickerProps) {
  return (
    <svg viewBox="0 0 260 170" className={className} role={title ? "img" : undefined} aria-hidden={title ? undefined : true} aria-label={title}>
      <rect x="0" y="0" width="260" height="170" rx="6" fill={bg} />
      <line x1="0" y1="40" x2="260" y2="40" stroke="#e3242b" strokeWidth="2" />
      {[64, 88, 112, 136, 160].map((y) => (
        <line key={y} x1="0" y1={y} x2="260" y2={y} stroke="#8cb8e8" strokeWidth="1.2" />
      ))}
      <text x="18" y="30" fill={fg} fontSize="18" style={{ fontFamily: "var(--font-gochi)" }}>
        cue card 1
      </text>
      <text x="18" y="84" fill={fg} fontSize="24" style={{ fontFamily: "var(--font-gochi)" }}>
        {label}
      </text>
      <text x="18" y="132" fill={fg} fontSize="20" style={{ fontFamily: "var(--font-gochi)" }}>
        3 points, 1 story, 0 umms
      </text>
    </svg>
  );
}

export function TicketStub({ className, bg = "#1f5fd6", fg = "#fff5da", label = "ADMIT ONE", title }: StickerProps) {
  return (
    <svg viewBox="0 0 280 130" className={className} role={title ? "img" : undefined} aria-hidden={title ? undefined : true} aria-label={title}>
      <path
        d="M14 4 H266 a10 10 0 0 0 10 10 V50 a15 15 0 0 0 0 30 V116 a10 10 0 0 0 -10 10 H14 a10 10 0 0 0 -10 -10 V80 a15 15 0 0 0 0 -30 V14 a10 10 0 0 0 10 -10 Z"
        fill={EDGE}
      />
      <path
        d="M20 12 H260 a8 8 0 0 0 8 8 V52 a13 13 0 0 0 0 26 V110 a8 8 0 0 0 -8 8 H20 a8 8 0 0 0 -8 -8 V78 a13 13 0 0 0 0 -26 V20 a8 8 0 0 0 8 -8 Z"
        fill={bg}
      />
      <line x1="200" y1="18" x2="200" y2="112" stroke={fg} strokeWidth="2" strokeDasharray="4 5" />
      <text x="104" y="62" textAnchor="middle" fill={fg} fontSize="34" fontWeight="800" style={{ fontFamily: "var(--font-bricolage)", fontVariationSettings: '"wdth" 75' }}>
        {label}
      </text>
      <text x="104" y="88" textAnchor="middle" fill={fg} fontSize="12" fontWeight="700" letterSpacing="2.5" style={{ fontFamily: "var(--font-bricolage)" }}>
        INTERACTUP LIVE
      </text>
      <text x="234" y="72" textAnchor="middle" fill={fg} fontSize="18" fontWeight="800" transform="rotate(-90 234 66)" style={{ fontFamily: "var(--font-bricolage)" }}>
        No. 001
      </text>
    </svg>
  );
}

export function StarBadge({ className, bg = "#1f5fd6", fg = "#fff5da", label = "YOU SPOKE", title }: StickerProps) {
  const points = Array.from({ length: 28 }, (_, i) => {
    const r = i % 2 === 0 ? 96 : 82;
    const a = (i / 28) * Math.PI * 2;
    return `${(100 + r * Math.cos(a)).toFixed(1)},${(100 + r * Math.sin(a)).toFixed(1)}`;
  }).join(" ");
  const inner = Array.from({ length: 28 }, (_, i) => {
    const r = i % 2 === 0 ? 88 : 75;
    const a = (i / 28) * Math.PI * 2;
    return `${(100 + r * Math.cos(a)).toFixed(1)},${(100 + r * Math.sin(a)).toFixed(1)}`;
  }).join(" ");
  const [a, b] = label.split(" ");
  return (
    <svg viewBox="0 0 200 200" className={className} role={title ? "img" : undefined} aria-hidden={title ? undefined : true} aria-label={title}>
      <polygon points={points} fill={EDGE} />
      <polygon points={inner} fill={bg} />
      <text x="100" y="98" textAnchor="middle" fill={fg} fontSize="38" fontWeight="800" style={{ fontFamily: "var(--font-bricolage)", fontVariationSettings: '"wdth" 75' }}>
        {a}
      </text>
      <text x="100" y="134" textAnchor="middle" fill={fg} fontSize="38" fontWeight="800" style={{ fontFamily: "var(--font-bricolage)", fontVariationSettings: '"wdth" 75' }}>
        {b ?? ""}
      </text>
    </svg>
  );
}

export function UmmBubble({ className, bg = "#fffdf6", fg = "#e3242b", title }: StickerProps) {
  return (
    <svg viewBox="0 0 220 170" className={className} role={title ? "img" : undefined} aria-hidden={title ? undefined : true} aria-label={title}>
      <path d="M20 10 H200 a14 14 0 0 1 14 14 V110 a14 14 0 0 1 -14 14 H90 L52 162 L58 124 H20 a14 14 0 0 1 -14 -14 V24 a14 14 0 0 1 14 -14Z" fill={EDGE} />
      <path d="M24 18 H196 a8 8 0 0 1 8 8 V108 a8 8 0 0 1 -8 8 H86 L60 146 L64 116 H24 a8 8 0 0 1 -8 -8 V26 a8 8 0 0 1 8 -8Z" fill={bg} stroke="#1b1714" strokeWidth="3" />
      <text x="110" y="86" textAnchor="middle" fill="#1b1714" fontSize="52" fontWeight="800" style={{ fontFamily: "var(--font-bricolage)", fontVariationSettings: '"wdth" 75' }}>
        UMM...
      </text>
      <line x1="40" y1="96" x2="180" y2="44" stroke={fg} strokeWidth="10" strokeLinecap="round" />
    </svg>
  );
}

export function StreakBadge({ className, bg = "#ff5d3a", fg = "#fff5da", label = "DAY 7", title }: StickerProps) {
  const id = useId();
  return (
    <svg viewBox="0 0 200 200" className={className} role={title ? "img" : undefined} aria-hidden={title ? undefined : true} aria-label={title}>
      <circle cx="100" cy="100" r="98" fill={EDGE} />
      <circle cx="100" cy="100" r="90" fill={bg} />
      <Ring id={`${id}s`} text="SHOW UP  •  SPEAK UP  •  KEEP IT GOING  •  " r={74} fg={fg} size={10.5} />
      <path
        d="M100 50 C112 70 132 78 128 106 C126 124 114 136 100 136 C84 136 72 124 72 108 C72 92 82 86 86 74 C92 82 92 90 98 92 C102 78 98 64 100 50Z"
        fill={fg}
      />
      <text x="100" y="160" textAnchor="middle" fill={fg} fontSize="20" fontWeight="800" style={{ fontFamily: "var(--font-bricolage)", fontVariationSettings: '"wdth" 75' }}>
        {label}
      </text>
    </svg>
  );
}

export function Logo({ className, bg = "currentColor", fg = "var(--field)" }: { className?: string; bg?: string; fg?: string }) {
  return (
    <svg viewBox="0 0 220 120" className={className} aria-hidden>
      <g transform="rotate(-5 110 60)">
        <path d="M18 14 H202 a12 12 0 0 1 12 12 V82 a12 12 0 0 1 -12 12 H86 L58 114 L62 94 H18 a12 12 0 0 1 -12 -12 V26 a12 12 0 0 1 12 -12Z" fill={bg} />
        <text x="110" y="58" textAnchor="middle" fill={fg} fontSize="40" fontWeight="800" style={{ fontFamily: "var(--font-bricolage)", fontVariationSettings: '"wdth" 75' }}>
          INTERACT
        </text>
        <text x="168" y="86" textAnchor="middle" fill={fg} fontSize="26" fontWeight="800" style={{ fontFamily: "var(--font-bricolage)", fontVariationSettings: '"wdth" 75' }}>
          UP
        </text>
        <path d="M140 80 l10 -12 l10 12" fill="none" stroke={fg} strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
      </g>
    </svg>
  );
}

export function Squiggle({ className, d = "M2 30 C40 2, 80 58, 120 30 S200 2, 238 30" }: { className?: string; d?: string }) {
  return (
    <svg viewBox="0 0 240 60" className={className} aria-hidden fill="none">
      <path d={d} stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}
