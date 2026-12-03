import { PageShell } from "@/components/shell/page-shell";
import { Hero } from "@/components/home/hero";
import { FearCollage } from "@/components/home/fear-collage";
import { Doors } from "@/components/home/doors";
import { HereFor } from "@/components/home/here-for";
import { LiveTickets } from "@/components/home/live-tickets";
import { BoothTeaser } from "@/components/home/booth-teaser";
import { ImpactStrip } from "@/components/home/impact-strip";
import { Marquee } from "@/components/motion/marquee";
import { MicSticker } from "@/components/art/stickers";
import { ScallopEdge } from "@/components/art/props";
import { ArchEdge } from "@/components/motion/primitives";
import { getEvents, getImpactStats } from "@/lib/data";

const initiatives = [
  "Impromptu debates",
  "Fluency coaching",
  "Wellness circles",
  "Casing challenges",
  "Theatre collective",
  "Startup pitches",
  "City meetups",
  "Campus immersion",
];

export default async function HomePage() {
  const [events, stats] = await Promise.all([getEvents(), getImpactStats()]);
  return (
    <PageShell palette="home">
      <Hero />
      <FearCollage />
      <div className="-rotate-2 bg-accent py-4 text-[#fff8ea]">
        <Marquee speed={36} label="InteractUp initiatives">
          {initiatives.map((t) => (
            <span key={t} className="display flex items-center gap-5 pr-5 text-4xl sm:text-6xl">
              {t}
              <MicSticker className="size-10 sm:size-14" bg="#3d0610" fg="#ffc531" label="INTERACTUP  •  INTERACTUP  •  " />
            </span>
          ))}
        </Marquee>
      </div>
      <Doors />
      <HereFor />
      <LiveTickets events={events.slice(0, 3)} />
      {/* The booth sits in a proscenium: an arch rises into it and a valance hangs off its bottom edge. */}
      <ArchEdge color="#14060a" />
      <BoothTeaser />
      <ScallopEdge color="#14060a" count={14} className="-mt-px h-8 sm:h-14" />
      <ImpactStrip stats={stats} />
    </PageShell>
  );
}
