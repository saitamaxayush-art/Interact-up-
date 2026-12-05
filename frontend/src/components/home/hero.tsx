import Link from "next/link";
import { KineticTitle } from "@/components/motion/kinetic-title";
import { Draggable, Magnetic } from "@/components/motion/primitives";
import { CueCard, NameBadge, StarBadge, UmmBubble } from "@/components/art/stickers";
import { HeroMic } from "@/components/three/hero-mic";

export function Hero() {
  return (
    <section className="relative overflow-hidden pt-28 sm:pt-32">
      <p className="intro-rise [--d:0.55s] relative z-10 mx-auto max-w-[22rem] px-4 text-center text-sm font-semibold sm:absolute sm:top-28 sm:left-8 sm:mx-0 sm:max-w-[16rem] sm:text-left">
        A free, student-led public speaking and leadership community in India.
      </p>

      <div className="relative z-10 mx-auto mt-6 max-w-[1400px] px-3 text-center sm:mt-10">
        <p className="intro-rise hand -rotate-3 text-2xl sm:text-3xl">You don&apos;t have to be great to start.</p>
        <KineticTitle
          lines={["Get on", "stage."]}
          className="display mt-2 text-[27vw] text-ink sm:text-[19vw] lg:text-[16.5rem]"
          delay={0.35}
        />
        <p className="intro-rise [--d:0.6s] mx-auto mt-6 max-w-xl text-lg sm:text-xl">
          InteractUp helps students beat stage fear, practise public speaking and lead with confidence, alongside peers who cheer you on.
        </p>
        <div className="intro-rise [--d:0.75s] mt-7 flex flex-wrap items-center justify-center gap-3">
          <Magnetic>
            <Link href="/speak" className="btn text-lg">
              Try the 30-second booth
            </Link>
          </Magnetic>
          <Link href="/circles" className="btn btn-ghost text-lg">
            Find your circle
          </Link>
        </div>
      </div>

      {/* loose props around the headline */}
      <Draggable className="intro-rise [--d:0.85s] absolute top-[30%] left-[3%] hidden w-44 md:block lg:w-52" rotate={-12} label="Name badge sticker">
        <NameBadge label="First talk" />
      </Draggable>
      <Draggable className="intro-rise [--d:0.95s] absolute top-[24%] right-[4%] hidden w-36 md:block lg:w-44" rotate={10} label="Sticker with umm crossed out">
        <UmmBubble />
      </Draggable>
      <Draggable className="intro-rise [--d:1.05s] absolute top-[52%] right-[8%] hidden w-28 lg:block" rotate={-8} label="Star sticker">
        <StarBadge bg="var(--pop)" />
      </Draggable>
      <Draggable className="intro-rise [--d:1.15s] absolute top-[56%] left-[7%] hidden w-52 lg:block" rotate={6} label="Cue card">
        <CueCard />
      </Draggable>

      {/* the stage: an arch with the mic standing in it */}
      <div className="relative mt-10 sm:mt-4">
        <div aria-hidden className="intro-rise [--d:0.2s] absolute inset-x-[-10%] bottom-0 h-[62%] rounded-t-[50%] bg-deep" />
        <div className="intro-rise [--d:0.45s] relative">
          <HeroMic className="relative mx-auto w-[min(92vw,560px)] pb-10 text-on-deep" beam="#fff1c1" accent="#e3242b" />
        </div>
      </div>
    </section>
  );
}
