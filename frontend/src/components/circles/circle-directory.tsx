import { useId } from "react";
import type { Circle } from "@/lib/types";
import { cap } from "@/lib/format";

const discs = ["#ff5d3a", "#ffc531", "#4fd8cf", "#effffd"];

/** A round seal for each circle: its format runs around the rim and spins when you hover the card. */
function Emblem({ n, ring, bg }: { n: number; ring: string; bg: string }) {
  const id = `${useId().replace(/[^a-zA-Z0-9]/g, "")}ring`;
  const text = `${ring.toUpperCase()}  •  `.repeat(Math.max(1, Math.round(48 / (ring.length + 5))));
  return (
    <svg viewBox="0 0 200 200" className="size-full" aria-hidden>
      <circle cx="100" cy="100" r="98" fill="#fffdf6" />
      <circle cx="100" cy="100" r="90" fill={bg} />
      <g className="origin-center transition-transform duration-[1.2s] ease-out group-hover:rotate-[200deg] motion-reduce:transition-none" style={{ transformBox: "view-box" }}>
        <defs>
          <path id={id} d="M100,100 m-70,0 a70,70 0 1,1 140,0 a70,70 0 1,1 -140,0" />
        </defs>
        <text fill="#032c2a" fontSize="12.5" fontWeight="800" letterSpacing="1.6" style={{ fontFamily: "var(--font-bricolage)" }}>
          <textPath href={`#${id}`} textLength="430">
            {text}
          </textPath>
        </text>
      </g>
      <circle cx="100" cy="100" r="50" fill="#032c2a" />
      <text x="100" y="124" textAnchor="middle" fill={bg} fontSize="68" fontWeight="800" style={{ fontFamily: "var(--font-bricolage)", fontVariationSettings: '"wdth" 75' }}>
        {String(n).padStart(2, "0")}
      </text>
    </svg>
  );
}

/** Every circle as a seal and a short card, staggered like seats around a room rather than a spreadsheet grid. */
export function CircleDirectory({ circles }: { circles: Circle[] }) {
  return (
    <ul className="mt-14 grid gap-x-8 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">
      {circles.map((c, i) => (
        <li key={c.id} className={i % 3 === 1 ? "lg:translate-y-16" : i % 3 === 2 ? "lg:translate-y-6" : ""}>
          <article className="group relative flex h-full flex-col">
            <div className="flex items-end gap-4">
              <div className="w-28 shrink-0 transition-transform duration-500 group-hover:-rotate-6 sm:w-32">
                <Emblem n={i + 1} ring={c.format} bg={discs[i % discs.length]} />
              </div>
              <h3 className="display pb-2 text-4xl sm:text-5xl">{c.name}</h3>
            </div>
            <p className="mt-4 flex-1 text-lg">{c.summary}</p>
            <p className="mt-4 text-sm font-semibold">{c.format}</p>
            <ul className="mt-3 flex flex-wrap gap-2" aria-label="Topics">
              {c.tags.map((t) => (
                <li key={t} className="rounded-sm border-2 border-on-deep px-2 py-0.5 text-sm font-semibold">
                  {cap(t)}
                </li>
              ))}
            </ul>
          </article>
        </li>
      ))}
    </ul>
  );
}
