"use client";

import { useEffect } from "react";
import type { PaletteName } from "@/lib/types";
import { paletteSwatch } from "@/lib/site";

/** Mirrors the page palette onto <html> so overscroll areas and the browser bar match the page. */
export function PaletteSync({ palette }: { palette: PaletteName }) {
  useEffect(() => {
    document.documentElement.dataset.palette = palette;
    let meta = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
    if (!meta) {
      meta = document.createElement("meta");
      meta.name = "theme-color";
      document.head.appendChild(meta);
    }
    meta.content = paletteSwatch[palette].field;
  }, [palette]);
  return null;
}
