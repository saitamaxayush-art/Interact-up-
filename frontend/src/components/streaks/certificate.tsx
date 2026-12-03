import type { Certificate } from "@/lib/types";
import { Logo, StreakBadge } from "@/components/art/stickers";

/** The streak certificate as a printed object. Wrap in TiltCard for the 3D hover. */
export function CertificateCard({ cert }: { cert: Pick<Certificate, "code" | "holderName" | "title" | "issuedAt" | "streakDays"> }) {
  const date = new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Kolkata" }).format(new Date(cert.issuedAt));
  return (
    <div className="relative overflow-hidden rounded-[10px] border-[3px] border-[#1b1714] bg-[#fffdf6] p-6 text-[#1b1714] shadow-[10px_12px_0_rgba(0,0,0,0.25)] sm:p-10">
      <div aria-hidden className="absolute inset-3 rounded-md border-2 border-dashed border-[#1b1714]/30" />
      <div className="relative flex items-start justify-between gap-4">
        <Logo className="w-28 sm:w-36" bg="#1b1714" fg="#cdf54a" />
        <StreakBadge className="w-20 sm:w-28" bg="#ff5d3a" label={`DAY ${cert.streakDays}`} />
      </div>
      <p className="relative mt-6 text-sm font-semibold">This certifies that</p>
      <p className="hand relative mt-1 text-5xl sm:text-6xl">{cert.holderName}</p>
      <p className="relative mt-4 text-lg">completed a</p>
      <p className="display relative mt-1 text-5xl sm:text-6xl">{cert.title}</p>
      <div className="relative mt-8 flex flex-wrap items-end justify-between gap-4 border-t-2 border-[#1b1714] pt-4 text-sm">
        <div>
          <p className="font-semibold">Issued</p>
          <p>{date}</p>
        </div>
        <div className="text-right">
          <p className="font-semibold">Verification ID</p>
          <p className="text-base font-bold tracking-wide">{cert.code}</p>
        </div>
      </div>
    </div>
  );
}
