import { HorizontalWords } from "@/components/motion/horizontal-words";
import { KineticTitle } from "@/components/motion/kinetic-title";
import { DrawOnScroll, Draggable } from "@/components/motion/primitives";
import { CueCard, MicSticker, NameBadge, StarBadge, StreakBadge, TicketStub } from "@/components/art/stickers";

const words = [
  { w: "Speak up", s: <MicSticker className="w-full" bg="#1f5fd6" /> },
  { w: "Lead a room", s: <NameBadge className="w-full" label="Team lead" bg="#0e8a5f" /> },
  { w: "Pitch an idea", s: <TicketStub className="w-full" label="PITCH DAY" bg="#e3242b" /> },
  { w: "Make friends", s: <StarBadge className="w-full" label="NEW CREW" bg="#ff6a3d" /> },
  { w: "Keep going", s: <StreakBadge className="w-full" label="DAY 30" bg="#1f5fd6" /> },
];

/**
 * SweetTape's "to create, to fix, to protect" run, in our words. The lead-in sentence drops in
 * letter by letter when it arrives, and a pencil line draws down into the sideways run.
 */
export function HereFor() {
  return (
    <>
      <div className="relative px-4 pt-24 sm:px-8 sm:pt-32">
        <div className="relative mx-auto max-w-7xl">
          <KineticTitle
            as="h2"
            trigger="view"
            lines={["We're here for", "the first", "time you"]}
            className="display text-[21vw] sm:text-[15vw] lg:text-[13rem] [&>span:nth-of-type(2)]:mb-2 [&>span:nth-of-type(2)]:text-[0.36em] [&>span:nth-of-type(4)]:pl-[0.6em]"
            tilt={7}
          />
          <div className="mt-6 flex items-start gap-3 sm:absolute sm:top-0 sm:right-0 sm:mt-0 sm:flex-col sm:items-end">
            <Draggable className="w-52 sm:w-56 lg:w-64" rotate={6} label="Cue card reading: first time? good.">
              <div className="relative">
                <span className="tape -top-3 left-10 -rotate-3" />
                <CueCard className="w-full" label="First time? Good." />
              </div>
            </Draggable>
          </div>
        </div>
        <DrawOnScroll
          viewBox="0 0 200 160"
          d="M20 4 C 40 70, 160 40, 150 110 S 110 150, 100 158"
          className="mx-auto mt-6 h-28 w-40 text-ink sm:h-36"
          strokeWidth={3}
        />
        <p className="hand text-center text-2xl">keep scrolling, it keeps going</p>
      </div>
      <HorizontalWords height={420}>
        {words.map(({ w, s }, i) => (
          <div key={w} className="relative flex items-center gap-[3vw]">
            <span aria-hidden className="display text-ink/25 text-[12vw] leading-none sm:text-[9vw]">
              To
            </span>
            <span className="display text-[24vw] leading-none whitespace-nowrap sm:text-[19vw]">{w}</span>
            <Draggable
              className={`absolute w-[26vw] max-w-[220px] sm:w-[15vw] ${i % 2 ? "-top-[8vh] right-[8%]" : "-bottom-[6vh] left-[30%]"}`}
              rotate={i % 2 ? 12 : -10}
            >
              {s}
            </Draggable>
          </div>
        ))}
      </HorizontalWords>
    </>
  );
}
