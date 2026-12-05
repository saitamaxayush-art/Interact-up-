import type { Metadata, Viewport } from "next";
import { Bricolage_Grotesque, Gochi_Hand, Instrument_Sans } from "next/font/google";
import "./globals.css";
import { SmoothScroll } from "@/components/motion/smooth-scroll";
import { RouteCurtain } from "@/components/shell/route-curtain";
import { SoundToggle } from "@/components/shell/sound-toggle";
import { CommandMenu } from "@/components/shell/command-menu";
import { IntroLoader, introScript } from "@/components/shell/intro-loader";
import { IntroGate } from "@/components/shell/intro-gate";

const bricolage = Bricolage_Grotesque({
  subsets: ["latin"],
  variable: "--font-bricolage",
  axes: ["wdth", "opsz"],
  display: "swap",
});
const instrument = Instrument_Sans({ subsets: ["latin"], variable: "--font-instrument", display: "swap" });
const gochi = Gochi_Hand({ subsets: ["latin"], weight: "400", variable: "--font-gochi", display: "swap" });

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "InteractUp: free public speaking and leadership community for students in India",
    template: "%s | InteractUp",
  },
  description:
    "Practise public speaking, beat stage fear and meet people who push you forward. A free, student-led community with a 30-second Speak Booth, circles, events and streak certificates.",
  openGraph: {
    type: "website",
    siteName: "InteractUp",
    locale: "en_IN",
  },
};

export const viewport: Viewport = {
  themeColor: "#ffc531",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en-IN" data-palette="home" className={`${bricolage.variable} ${instrument.variable} ${gochi.variable} antialiased`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: introScript }} />
      </head>
      <body>
        <IntroLoader />
        <IntroGate />
        <SmoothScroll>
          {children}
          <RouteCurtain />
          <CommandMenu />
          <SoundToggle />
        </SmoothScroll>
      </body>
    </html>
  );
}
