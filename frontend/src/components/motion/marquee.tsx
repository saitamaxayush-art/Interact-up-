import type { ReactNode } from "react";

/** Endless band of text. The content renders twice so the loop is seamless; the copy is hidden from screen readers. */
export function Marquee({
  children,
  className,
  speed = 30,
  reverse = false,
  label,
}: {
  children: ReactNode;
  className?: string;
  speed?: number;
  reverse?: boolean;
  label?: string;
}) {
  return (
    <div className={`overflow-hidden ${className ?? ""}`} role={label ? "marquee" : undefined} aria-label={label}>
      <div className={`marquee-track flex w-max ${reverse ? "reverse" : ""}`} style={{ ["--marquee-speed" as string]: `${speed}s` }}>
        <div className="flex shrink-0 items-center">{children}</div>
        <div className="flex shrink-0 items-center" aria-hidden>
          {children}
        </div>
      </div>
    </div>
  );
}
