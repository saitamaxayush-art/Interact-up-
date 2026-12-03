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
      <BoothTeaser />
      <ImpactStrip stats={stats} />
    </PageShell>
  );
}
