import { CameraRun, Letters, type Station } from "@/components/motion/camera-run";
import { CueCard, MicSticker, NameBadge, StarBadge, StreakBadge, TicketStub, UmmBubble } from "@/components/art/stickers";

function Card({ bg, children }: { bg: string; children: React.ReactNode }) {
  return (
    <div className="grid aspect-square place-items-center rounded-[18%] p-[9%] shadow-[8px_10px_0_rgba(0,0,0,0.22)]" style={{ background: bg }}>
      {children}
    </div>
  );
}

const title = (
  <h2 className="display text-center text-[19vw] leading-[0.86] whitespace-nowrap lg:text-[12vw]">
    <span className="sr-only">We&apos;re here for the first time you</span>
    <span aria-hidden className="flex justify-center">
      <Letters text="We’re here for" seed={1} />
    </span>
    <span aria-hidden className="flex justify-center">
      <Letters text="the first" seed={2} />
    </span>
    <span aria-hidden className="flex justify-center">
      <Letters text="time you" seed={5} />
    </span>
  </h2>
);

// The camera starts on the title, drops to the first word, then zigzags down and up across the rest.
const stations: Station[] = [
  {
    at: { x: 7, y: 20 },
    content: title,
    note: "keep scrolling, it keeps going",
    props: [
      { node: <CueCard className="w-full rotate-6" label="First time? Good." />, x: 86, y: -42, w: "15vw", drift: 14, spin: 6 },
      { node: <UmmBubble className="w-full -rotate-12" />, x: -12, y: 88, w: "12vw", drift: -10 },
    ],
  },
  {
    at: { x: 28, y: 100 },
    lead: "To",
    word: "Speak up",
    slot: (
      <Card bg="#1f5fd6">
        <MicSticker className="w-full" bg="#e3242b" />
      </Card>
    ),
    note: "two minutes, any topic",
    props: [
      { node: <StarBadge className="w-full" bg="#ff6a3d" label="YOU SPOKE" />, x: 66, y: -34, w: "15vw", drift: 22, spin: 70 },
      { node: <UmmBubble className="w-full" />, x: 90, y: 72, w: "13vw", drift: -18, spin: -20 },
    ],
  },
  {
    at: { x: 190, y: 164 },
    lead: "To",
    word: "Lead a room",
    slot: (
      <Card bg="#0e8a5f">
        <NameBadge className="w-full" label="Team lead" bg="#e3242b" />
      </Card>
    ),
    note: "teams of three",
    props: [
      { node: <MicSticker className="w-full" bg="#1f5fd6" />, x: 47, y: 62, w: "17vw", drift: 26, spin: 150 },
      { node: <TicketStub className="w-full" bg="#e3242b" label="YOUR TURN" />, x: 72, y: -30, w: "20vw", drift: -16, spin: -14 },
    ],
  },
  {
    at: { x: 385, y: 104 },
    lead: "To",
    word: "Pitch an idea",
    slot: (
      <Card bg="#e3242b">
        <TicketStub className="w-full -rotate-12" label="PITCH DAY" bg="#3d0610" fg="#ffc531" />
      </Card>
    ),
    note: "before it is perfect",
    props: [
      { node: <StarBadge className="w-full" bg="#1f5fd6" label="GOOD IDEA" />, x: 34, y: -42, w: "15vw", drift: 18, spin: -90 },
      { node: <CueCard className="w-full -rotate-6" label="Slide one: the problem" />, x: 70, y: 70, w: "19vw", drift: -22, spin: 10 },
    ],
  },
  {
    at: { x: 590, y: 168 },
    lead: "To",
    word: "Make friends",
    slot: (
      <Card bg="#ff6a3d">
        <StarBadge className="w-full" label="NEW CREW" bg="#1f5fd6" />
      </Card>
    ),
    note: "ten to twelve peers",
    props: [
      { node: <NameBadge className="w-full" label="Hi, I'm new" bg="#1f5fd6" />, x: 40, y: 68, w: "18vw", drift: 20, spin: 16 },
      { node: <MicSticker className="w-full" bg="#0e8a5f" />, x: 80, y: -40, w: "14vw", drift: -24, spin: -160 },
    ],
  },
  {
    at: { x: 790, y: 108 },
    lead: "To",
    word: "Keep going",
    slot: (
      <Card bg="#3d0610">
        <StreakBadge className="w-full" label="DAY 30" bg="#ff6a3d" />
      </Card>
    ),
    props: [{ node: <StreakBadge className="w-full" label="DAY 21" bg="#1f5fd6" />, x: 62, y: 64, w: "16vw", drift: 22, spin: 120 }],
  },
];

/** SweetTape's "to create, to fix, to protect" run, in our words, filmed by a roaming camera. */
export function HereFor() {
  return <CameraRun stations={stations} className="mt-10" />;
}
