"use client";

import { useId, useMemo, useState } from "react";
import { Check, Copy } from "lucide-react";

/** Writes a LinkedIn post from your streak details. Nothing is posted; you copy and share it yourself. */
export function LinkedInPost() {
  const id = useId();
  const [name, setName] = useState("");
  const [days, setDays] = useState(21);
  const [learned, setLearned] = useState("");
  const [code, setCode] = useState("");
  const [copied, setCopied] = useState(false);

  const post = useMemo(() => {
    const lines = [
      `${days} days of practising public speaking with InteractUp.`,
      "",
      learned.trim() ? `What changed: ${learned.trim()}` : "What changed: I stopped waiting to feel ready before I spoke up.",
      "",
      "Every day I took a surprise topic and spoke for 30 seconds. Some days were rough. I kept going anyway.",
    ];
    if (code.trim()) lines.push("", `Certificate ID: ${code.trim().toUpperCase()} (verify it on the InteractUp site)`);
    lines.push("", "If stage fear is holding you back, start small. You don't have to be great to start.", "", "#PublicSpeaking #InteractUp #StudentLeadership");
    if (name.trim()) lines.push("", `- ${name.trim()}`);
    return lines.join("\n");
  }, [name, days, learned, code]);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(post);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <div className="card grid gap-4 p-6">
        <div>
          <label htmlFor={`${id}-n`} className="mb-1 block font-semibold">
            Your name <span className="font-normal opacity-70">(optional)</span>
          </label>
          <input id={`${id}-n`} className="field-input" value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" />
        </div>
        <div>
          <label htmlFor={`${id}-d`} className="mb-1 block font-semibold">
            Streak length: {days} days
          </label>
          <input id={`${id}-d`} type="range" min={3} max={120} value={days} onChange={(e) => setDays(Number(e.target.value))} className="w-full accent-[#172100]" />
        </div>
        <div>
          <label htmlFor={`${id}-l`} className="mb-1 block font-semibold">
            One thing that changed <span className="font-normal opacity-70">(optional)</span>
          </label>
          <textarea id={`${id}-l`} rows={3} className="field-input" value={learned} onChange={(e) => setLearned(e.target.value)} placeholder="For example: I spoke first in a group discussion for the first time." />
        </div>
        <div>
          <label htmlFor={`${id}-c`} className="mb-1 block font-semibold">
            Certificate ID <span className="font-normal opacity-70">(optional)</span>
          </label>
          <input id={`${id}-c`} className="field-input uppercase" value={code} onChange={(e) => setCode(e.target.value)} placeholder="IU-DEMO-0001" />
        </div>
      </div>
      <div className="card flex flex-col p-6">
        <p className="mb-2 text-sm font-semibold">Preview</p>
        <pre className="flex-1 font-sans text-base whitespace-pre-wrap" aria-live="polite">
          {post}
        </pre>
        <button type="button" onClick={copy} className="btn btn-paper mt-5 self-start">
          {copied ? <Check aria-hidden className="size-4" /> : <Copy aria-hidden className="size-4" />}
          {copied ? "Copied to clipboard" : "Copy post text"}
        </button>
      </div>
    </div>
  );
}
