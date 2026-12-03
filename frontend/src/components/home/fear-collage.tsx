import { Parallax } from "@/components/motion/primitives";
import { CueCard, MicSticker, TicketStub } from "@/components/art/stickers";

/** The "we've all been there" moment, on kraft card stock, like SweetTape's emergency list. */
export function FearCollage() {
  return (
    <section className="relative overflow-hidden bg-deep px-4 py-24 text-on-deep sm:px-8 sm:py-32" aria-labelledby="fear-title">
      <div className="relative mx-auto grid max-w-7xl items-center gap-10 lg:grid-cols-[0.8fr_1.2fr]">
        <div className="relative order-2 h-[340px] sm:h-[440px] lg:order-1">
          <Parallax speed={0.25} className="absolute top-4 left-2 w-[62%] -rotate-6">
            <div className="relative">
              <span className="tape -top-3 left-8 -rotate-6" />
              <CueCard className="w-full drop-shadow-xl" label="Hands shaking. Again." />
            </div>
          </Parallax>
          <Parallax speed={0.5} className="absolute top-[45%] right-2 w-[46%] rotate-6">
            <MicSticker className="w-full drop-shadow-xl" bg="#e3242b" />
          </Parallax>
          <Parallax speed={0.1} className="absolute bottom-0 left-[10%] w-[58%] -rotate-3">
            <TicketStub className="w-full drop-shadow-xl" bg="#1f5fd6" label="VIVA DAY" />
          </Parallax>
        </div>
        <div className="relative order-1 rotate-1 rounded-md bg-[#c9a473] p-7 text-[#2a1606] shadow-[10px_12px_0_rgba(0,0,0,0.35)] sm:p-12 lg:order-2">
          <span className="tape -top-3 left-1/2 -translate-x-1/2 rotate-2" />
          <h2 id="fear-title" className="display text-[12vw] sm:text-7xl lg:text-[5.6rem]">
            Blank mind at the mic. Shaky hands in a viva. A group discussion you never spoke in.
          </h2>
          <p className="hand mt-6 text-2xl sm:text-3xl">We have all been there. Everyone starts there.</p>
          <p className="mt-4 max-w-xl text-lg">
            InteractUp is where you practise until it stops being scary: short challenges, small circles, and a room that claps for the attempt, not just the result.
          </p>
        </div>
      </div>
    </section>
  );
}
