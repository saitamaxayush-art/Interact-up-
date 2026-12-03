// Printed props and paper edges that sit alongside the die-cut stickers:
// theatre bulb signs, rubber stamps, receipt edges, push pins, sticker backing sheets.
// All decorative SVG; anything that carries meaning gets its text from the surrounding HTML.
import { useId, type CSSProperties, type ReactNode } from "react";

const EDGE = "#fffdf6";

/** A theatre marquee sign ringed with bulbs that chase. Reduced motion leaves every bulb lit. */
export function BulbSign({
  children,
  className,
  bg = "var(--deep)",
  fg = "var(--on-deep)",
  bulb = "#ffe9a8",
}: {
  children: ReactNode;
  className?: string;
  bg?: string;
  fg?: string;
  bulb?: string;
}) {
  const top = 18;
  const side = 4;
  return (
    <div className={`relative isolate ${className ?? ""}`} style={{ color: fg }}>
      <div className="absolute inset-0 -z-10 rounded-[10px] border-4 border-current" style={{ background: bg }} />
      <div aria-hidden className="pointer-events-none absolute inset-x-3 top-1.5 flex justify-between">
        {Array.from({ length: top }, (_, i) => (
          <Bulb key={i} i={i} color={bulb} />
        ))}
      </div>
      <div aria-hidden className="pointer-events-none absolute inset-x-3 bottom-1.5 flex justify-between">
        {Array.from({ length: top }, (_, i) => (
          <Bulb key={i} i={top - i} color={bulb} />
        ))}
      </div>
      <div aria-hidden className="pointer-events-none absolute inset-y-6 left-1.5 flex flex-col justify-between">
        {Array.from({ length: side }, (_, i) => (
          <Bulb key={i} i={i + 1} color={bulb} />
        ))}
      </div>
      <div aria-hidden className="pointer-events-none absolute inset-y-6 right-1.5 flex flex-col justify-between">
        {Array.from({ length: side }, (_, i) => (
          <Bulb key={i} i={i + 2} color={bulb} />
        ))}
      </div>
      <div className="px-8 py-7 sm:px-12 sm:py-9">{children}</div>
    </div>
  );
}

function Bulb({ i, color }: { i: number; color: string }) {
  return (
    <svg viewBox="0 0 12 12" className="bulb size-2.5 sm:size-3" style={{ animationDelay: `${(i % 3) * 0.33}s` } as CSSProperties}>
      <circle cx="6" cy="6" r="5" fill={color} />
    </svg>
  );
}

/** A rubber-stamp impression: double border, slightly rough, one or two words. */
export function RubberStamp({ text, sub, className, color = "#b3001b" }: { text: string; sub?: string; className?: string; color?: string }) {
  const fid = `stamp${useId().replace(/[^a-zA-Z0-9]/g, "")}`;
  return (
    <svg viewBox="0 0 220 96" className={className} aria-hidden>
      <defs>
        <filter id={fid} x="-5%" y="-5%" width="110%" height="110%">
          <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" result="n" />
          <feColorMatrix in="n" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -1.4 1.15" result="m" />
          <feComposite in="SourceGraphic" in2="m" operator="in" />
        </filter>
      </defs>
      <g filter={`url(#${fid})`} fill="none" stroke={color}>
        <rect x="4" y="4" width="212" height="88" rx="8" strokeWidth="6" />
        <rect x="14" y="14" width="192" height="68" rx="4" strokeWidth="2" />
        <text
          x="110"
          y={sub ? 56 : 64}
          textAnchor="middle"
          fill={color}
          stroke="none"
          fontSize={sub ? 40 : 46}
          fontWeight="800"
          letterSpacing="2"
          style={{ fontFamily: "var(--font-bricolage)", fontVariationSettings: '"wdth" 75' }}
        >
          {text}
        </text>
        {sub && (
          <text x="110" y="74" textAnchor="middle" fill={color} stroke="none" fontSize="12" fontWeight="700" letterSpacing="3" style={{ fontFamily: "var(--font-bricolage)" }}>
            {sub}
          </text>
        )}
      </g>
    </svg>
  );
}

/** A zigzag edge, like a receipt torn off a roll. Place it flush under (or over) a block of the same colour. */
export function ZigzagEdge({ className, color = "var(--paper)", teeth = 24, flip = false }: { className?: string; color?: string; teeth?: number; flip?: boolean }) {
  const w = 100 / teeth;
  let d = "M0 0 ";
  for (let i = 0; i < teeth; i++) d += `L${(i * w + w / 2).toFixed(3)} 10 L${((i + 1) * w).toFixed(3)} 0 `;
  d += "Z";
  return (
    <svg viewBox="0 0 100 10" preserveAspectRatio="none" className={`block w-full ${className ?? "h-3"}`} style={flip ? { transform: "scaleY(-1)" } : undefined} aria-hidden>
      <path d={d} fill={color} />
    </svg>
  );
}

/** A scalloped edge, like a ticket or a stage valance. */
export function ScallopEdge({ className, color = "var(--deep)", count = 18, flip = false }: { className?: string; color?: string; count?: number; flip?: boolean }) {
  const w = 100 / count;
  let d = "M0 0 ";
  for (let i = 0; i < count; i++) d += `Q${(i * w + w / 2).toFixed(3)} 16 ${((i + 1) * w).toFixed(3)} 0 `;
  d += "Z";
  return (
    <svg viewBox="0 0 100 10" preserveAspectRatio="none" className={`block w-full ${className ?? "h-6"}`} style={flip ? { transform: "scaleY(-1)" } : undefined} aria-hidden>
      <path d={d} fill={color} />
    </svg>
  );
}

/** A round push pin, seen from above. */
export function PushPin({ className, color = "#d7263d" }: { className?: string; color?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden>
      <ellipse cx="18" cy="20" rx="11" ry="9" fill="rgb(0 0 0 / 0.25)" />
      <circle cx="15" cy="15" r="11" fill={color} stroke="rgb(0 0 0 / 0.35)" strokeWidth="1.5" />
      <circle cx="11.5" cy="11" r="3.5" fill="#fff" opacity="0.55" />
    </svg>
  );
}

/** The shapes stats get printed on. Each returns an SVG that fills its box. */
export type StickerShape = "burst" | "round" | "ticket" | "tag";

export function ShapeBacking({ shape, bg, className }: { shape: StickerShape; bg: string; className?: string }) {
  if (shape === "burst") {
    const pts = (r1: number, r2: number) =>
      Array.from({ length: 32 }, (_, i) => {
        const r = i % 2 === 0 ? r1 : r2;
        const a = (i / 32) * Math.PI * 2;
        return `${(100 + r * Math.cos(a)).toFixed(1)},${(100 + r * Math.sin(a)).toFixed(1)}`;
      }).join(" ");
    return (
      <svg viewBox="0 0 200 200" className={className} aria-hidden preserveAspectRatio="none">
        <polygon points={pts(99, 86)} fill={EDGE} />
        <polygon points={pts(92, 80)} fill={bg} />
      </svg>
    );
  }
  if (shape === "round") {
    return (
      <svg viewBox="0 0 200 200" className={className} aria-hidden preserveAspectRatio="none">
        <circle cx="100" cy="100" r="99" fill={EDGE} />
        <circle cx="100" cy="100" r="91" fill={bg} />
        <circle cx="100" cy="100" r="80" fill="none" stroke={EDGE} strokeOpacity="0.6" strokeWidth="2" strokeDasharray="3 6" />
      </svg>
    );
  }
  if (shape === "ticket") {
    return (
      <svg viewBox="0 0 300 180" className={className} aria-hidden preserveAspectRatio="none">
        <path d="M14 2 H286 a12 12 0 0 0 12 12 V70 a20 20 0 0 0 0 40 V166 a12 12 0 0 0 -12 12 H14 a12 12 0 0 0 -12 -12 V110 a20 20 0 0 0 0 -40 V14 a12 12 0 0 0 12 -12 Z" fill={EDGE} />
        <path d="M20 10 H280 a10 10 0 0 0 10 10 V72 a18 18 0 0 0 0 36 V160 a10 10 0 0 0 -10 10 H20 a10 10 0 0 0 -10 -10 V108 a18 18 0 0 0 0 -36 V20 a10 10 0 0 0 10 -10 Z" fill={bg} />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 300 180" className={className} aria-hidden preserveAspectRatio="none">
      <path d="M60 2 H286 a12 12 0 0 1 12 12 V166 a12 12 0 0 1 -12 12 H60 L2 120 V60 Z" fill={EDGE} />
      <path d="M63 10 H280 a10 10 0 0 1 10 10 V160 a10 10 0 0 1 -10 10 H63 L10 117 V63 Z" fill={bg} />
      <circle cx="44" cy="90" r="10" fill={EDGE} />
      <circle cx="44" cy="90" r="6" fill="rgb(0 0 0 / 0.25)" />
    </svg>
  );
}

/**
 * A sticker backing sheet with the stickers already peeled off: just the die-cut outlines left.
 * Used where partner logos would go, so the empty space reads as honest, not as missing content.
 */
export function PeeledSheet({ className }: { className?: string }) {
  const dash = { fill: "none", stroke: "currentColor", strokeWidth: 2.5, strokeDasharray: "7 7", opacity: 0.55 } as const;
  return (
    <svg viewBox="0 0 520 360" className={className} aria-hidden>
      <rect x="6" y="6" width="508" height="348" rx="14" fill="currentColor" opacity="0.08" />
      <rect x="6" y="6" width="508" height="348" rx="14" fill="none" stroke="currentColor" strokeWidth="3" />
      {/* backing-paper slits */}
      <path d="M260 6 V354" stroke="currentColor" strokeWidth="1.5" opacity="0.3" />
      <circle cx="120" cy="110" r="66" {...dash} />
      <rect x="300" y="44" width="170" height="120" rx="16" {...dash} />
      <path d="M64 216 H230 a8 8 0 0 0 8 8 V250 a14 14 0 0 0 0 28 V304 a8 8 0 0 0 -8 8 H64 a8 8 0 0 0 -8 -8 V278 a14 14 0 0 0 0 -28 V224 a8 8 0 0 0 8 -8 Z" {...dash} />
      <polygon
        points={Array.from({ length: 24 }, (_, i) => {
          const r = i % 2 === 0 ? 74 : 62;
          const a = (i / 24) * Math.PI * 2;
          return `${(385 + r * Math.cos(a)).toFixed(1)},${(262 + r * Math.sin(a)).toFixed(1)}`;
        }).join(" ")}
        {...dash}
      />
    </svg>
  );
}

/** Two spiral-binder rings for the top of a tear-off pad. */
export function BinderRings({ className, count = 2 }: { className?: string; count?: number }) {
  return (
    <svg viewBox={`0 0 ${count * 40} 30`} className={className} aria-hidden>
      {Array.from({ length: count }, (_, i) => (
        <g key={i} transform={`translate(${i * 40 + 20} 0)`}>
          <ellipse cx="0" cy="22" rx="5" ry="4" fill="rgb(0 0 0 / 0.35)" />
          <path d="M-5 22 V8 a5 5 0 0 1 10 0 V22" fill="none" stroke="#3b3b3b" strokeWidth="3.5" strokeLinecap="round" />
        </g>
      ))}
    </svg>
  );
}

/** A hand-drawn arrow, for annotations next to handwritten notes. */
export function HandArrow({ className, d = "M6 10 C 40 4, 80 18, 108 44" }: { className?: string; d?: string }) {
  return (
    <svg viewBox="0 0 120 60" className={className} aria-hidden fill="none">
      <path d={d} stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
      <path d="M96 46 L110 46 L104 32" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
