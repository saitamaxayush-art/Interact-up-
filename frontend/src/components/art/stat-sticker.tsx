import type { ReactNode } from "react";
import { ShapeBacking, type StickerShape } from "./props";

const aspect: Record<StickerShape, string> = {
  burst: "aspect-square",
  round: "aspect-square",
  ticket: "aspect-[300/180]",
  tag: "aspect-[300/180]",
};

/** A figure printed on a die-cut sticker. The figure and its label are real text laid over the SVG backing. */
export function StatSticker({
  shape,
  bg,
  fg,
  figure,
  label,
  className,
}: {
  shape: StickerShape;
  bg: string;
  fg: string;
  figure: ReactNode;
  label: ReactNode;
  className?: string;
}) {
  const pad = shape === "tag" ? "pl-[22%] pr-[8%]" : shape === "ticket" ? "px-[12%]" : "px-[16%]";
  return (
    <div className={`relative ${aspect[shape]} ${className ?? ""}`} style={{ color: fg }}>
      <ShapeBacking shape={shape} bg={bg} className="absolute inset-0 size-full" />
      <div className={`relative flex size-full flex-col items-center justify-center text-center ${pad}`}>
        {figure}
        <span className="mt-1 block text-sm leading-tight font-semibold sm:text-base">{label}</span>
      </div>
    </div>
  );
}
