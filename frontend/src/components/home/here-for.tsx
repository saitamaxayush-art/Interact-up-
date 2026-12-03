import { HorizontalWords } from "@/components/motion/horizontal-words";
import { Draggable } from "@/components/motion/primitives";
import { MicSticker, NameBadge, StarBadge, StreakBadge, TicketStub } from "@/components/art/stickers";

const words = [
  { w: "Speak up", s: <MicSticker className="w-full" bg="#1f5fd6" /> },
  { w: "Lead a room", s: <NameBadge className="w-full" label="Team lead" bg="#0e8a5f" /> },
  { w: "Pitch an idea", s: <TicketStub className="w-full" label="PITCH DAY" bg="#e3242b" /> },
  { w: "Make friends", s: <StarBadge className="w-full" label="NEW CREW" bg="#ff6a3d" /> },
  { w: "Keep going", s: <StreakBadge className="w-full" label="DAY 30" bg="#1f5fd6" /> },
];

/** SweetTape's "to create, to fix, to protect" run, in our words: what members actually come here to do. */
export function HereFor() {
  return (
    <>
      <div className="px-4 pt-24 text-center sm:pt-32">
        <h2 className="display mx-auto max-w-5xl text-[13vw] sm:text-8xl">We&apos;re here for the first time you</h2>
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
