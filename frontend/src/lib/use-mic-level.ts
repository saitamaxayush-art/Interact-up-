"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { setMicOpen } from "@/lib/sound";

export type MicState = "idle" | "starting" | "on" | "denied" | "unsupported";

/**
 * Live microphone loudness, 0..1, smoothed. Audio is analysed in the browser and never sent anywhere.
 * `onFrame` receives the raw RMS each animation frame for callers that keep their own stats.
 */
export function useMicLevel(onFrame?: (rms: number, t: number) => void) {
  const level = useRef(0);
  const [state, setState] = useState<MicState>("idle");
  const ctxRef = useRef<AudioContext | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const rafRef = useRef(0);
  const frameCb = useRef(onFrame);
  useEffect(() => {
    frameCb.current = onFrame;
  }, [onFrame]);

  const stop = useCallback(() => {
    cancelAnimationFrame(rafRef.current);
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    ctxRef.current?.close().catch(() => {});
    ctxRef.current = null;
    level.current = 0;
    setMicOpen(false);
    setState((s) => (s === "on" || s === "starting" ? "idle" : s));
  }, []);

  const start = useCallback(async () => {
    if (!navigator.mediaDevices?.getUserMedia || typeof AudioContext === "undefined") {
      setState("unsupported");
      return false;
    }
    setState("starting");
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true },
      });
      const ctx = new AudioContext();
      const src = ctx.createMediaStreamSource(stream);
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 1024;
      src.connect(analyser);
      const buf = new Float32Array(analyser.fftSize);
      streamRef.current = stream;
      ctxRef.current = ctx;
      const loop = (t: number) => {
        analyser.getFloatTimeDomainData(buf);
        let sum = 0;
        for (let i = 0; i < buf.length; i++) sum += buf[i] * buf[i];
        const rms = Math.sqrt(sum / buf.length);
        const target = Math.min(1, rms * 6);
        level.current += (target - level.current) * (target > level.current ? 0.5 : 0.12);
        frameCb.current?.(rms, t);
        rafRef.current = requestAnimationFrame(loop);
      };
      rafRef.current = requestAnimationFrame(loop);
      setMicOpen(true);
      setState("on");
      return true;
    } catch {
      setState("denied");
      return false;
    }
  }, []);

  useEffect(() => stop, [stop]);

  return { level, state, start, stop };
}
