"use client";

import dynamic from "next/dynamic";
import { useReducedMotion } from "@/lib/use-reduced-motion";
import { useEffect, useRef, useState } from "react";
import { Mic, MicOff } from "lucide-react";
import { MicSticker } from "@/components/art/stickers";
import { useMicLevel } from "@/lib/use-mic-level";

const MicScene = dynamic(() => import("./mic-scene"), { ssr: false });

function hasWebGL() {
  try {
    const c = document.createElement("canvas");
    return !!(c.getContext("webgl2") || c.getContext("webgl"));
  } catch {
    return false;
  }
}

/**
 * The home page's signature moment: a 3D stage mic under a spotlight that answers your voice.
 * The mic is opt-in; without it the scene idles and follows the cursor.
 */
export function HeroMic({ beam, accent, className }: { beam?: string; accent?: string; className?: string }) {
  const box = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  const [gl, setGl] = useState<boolean | null>(null);
  const reduce = useReducedMotion();
  const { level, state, start, stop } = useMicLevel();

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- capability check needs the DOM
    setGl(hasWebGL());
    const el = box.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { rootMargin: "100px" });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const on = state === "on";
  const show3d = gl && !reduce;

  return (
    <div className={className}>
      <div ref={box} className="relative mx-auto aspect-square w-full">
        {show3d ? (
          <MicScene level={level} active={visible} beam={beam} accent={accent} className="absolute inset-0" />
        ) : (
          gl !== null && <MicSticker className="absolute inset-[18%]" title="InteractUp stage microphone" />
        )}
      </div>
      <div className="relative z-10 -mt-6 flex flex-col items-center gap-2 text-center">
        <button
          type="button"
          onClick={() => (on ? stop() : start())}
          aria-pressed={on}
          className="btn !bg-paper !text-paper-ink !border-paper-ink text-base"
        >
          {on ? <MicOff aria-hidden className="size-4" /> : <Mic aria-hidden className="size-4" />}
          {on ? "Turn mic off" : state === "starting" ? "Asking for mic..." : "Light the stage with your voice"}
        </button>
        <p className="max-w-xs text-sm opacity-85" aria-live="polite">
          {state === "denied"
            ? "Mic access was blocked. Allow it in your browser's site settings to try this."
            : state === "unsupported"
              ? "This browser can't share the mic. Try the latest Chrome, Edge, Safari or Firefox."
              : on
                ? "Say something. Your voice stays on this device."
                : "Optional. The spotlight reacts to how loud you are. Nothing is recorded or played back."}
        </p>
      </div>
    </div>
  );
}
