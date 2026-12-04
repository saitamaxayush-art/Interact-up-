import type { ReactNode } from "react";
import type { PaletteName } from "@/lib/types";
import { SiteHeader } from "./site-header";
import { SiteFooter } from "./site-footer";
import { PaletteSync } from "./palette-sync";

/** Every route renders inside a shell that owns its palette, header and footer. */
export function PageShell({
  palette,
  children,
  hideBooth = false,
}: {
  palette: PaletteName;
  children: ReactNode;
  hideBooth?: boolean;
}) {
  return (
    <div data-palette={palette} className="relative min-h-svh">
      <PaletteSync palette={palette} />
      <a href="#main" className="skip-link btn">
        Skip to content
      </a>
      <SiteHeader hideBooth={hideBooth} />
      <main id="main" tabIndex={-1} className="outline-none">
        {children}
      </main>
      <SiteFooter palette={palette} />
    </div>
  );
}
