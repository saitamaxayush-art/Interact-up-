"use client";

import { useRouter } from "next/navigation";
import { useId, useState } from "react";

/** Looks up a certificate by ID. Navigates to its public page. */
export function VerifyForm({ compact = false }: { compact?: boolean }) {
  const router = useRouter();
  const id = useId();
  const [code, setCode] = useState("");
  const [err, setErr] = useState<string | null>(null);
  return (
    <form
      className={`flex flex-col gap-3 ${compact ? "" : "sm:flex-row sm:items-end"}`}
      onSubmit={(e) => {
        e.preventDefault();
        const c = code.trim().toUpperCase();
        if (!/^[A-Z0-9-]{6,24}$/.test(c)) {
          setErr("Certificate IDs look like IU-DEMO-0001: letters, numbers and dashes.");
          return;
        }
        setErr(null);
        router.push(`/verify/${encodeURIComponent(c)}`);
      }}
    >
      <div className="flex-1">
        <label htmlFor={id} className="mb-1 block font-semibold">
          Certificate ID
        </label>
        <input
          id={id}
          value={code}
          onChange={(e) => setCode(e.target.value)}
          className="field-input uppercase"
          placeholder="IU-DEMO-0001"
          aria-invalid={err ? true : undefined}
          aria-describedby={err ? `${id}-e` : undefined}
          autoComplete="off"
        />
        {err && (
          <p id={`${id}-e`} className="mt-1 text-sm font-semibold text-[#b3001b]">
            {err}
          </p>
        )}
      </div>
      <button type="submit" className="btn btn-paper">
        Verify
      </button>
    </form>
  );
}
