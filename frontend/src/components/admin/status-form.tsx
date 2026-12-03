"use client";

import { useActionState } from "react";
import { updateInquiryStatus, updatePitchStatus } from "@/lib/actions";
import type { FormState } from "@/lib/types";

const options = [
  { value: "new", label: "New" },
  { value: "in_progress", label: "In progress" },
  { value: "closed", label: "Closed" },
];

/** Inline status changer for one inquiry or pitch row. */
export function StatusForm({ kind, id, status, label }: { kind: "inquiry" | "pitch"; id: string; status: string; label: string }) {
  const [state, action, pending] = useActionState<FormState, FormData>(kind === "inquiry" ? updateInquiryStatus : updatePitchStatus, null);
  return (
    <form action={action} className="flex items-center gap-2">
      <input type="hidden" name="id" value={id} />
      <label className="sr-only" htmlFor={`status-${id}`}>
        Status for {label}
      </label>
      <select id={`status-${id}`} name="status" defaultValue={status} className="field-input py-1 text-sm">
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
      <button type="submit" className="btn btn-ghost px-3 py-1 text-sm" disabled={pending}>
        {pending ? "Saving" : "Save"}
      </button>
      <span role="status" className="text-sm font-semibold">
        {state ? (state.ok ? "Saved" : state.error) : ""}
      </span>
    </form>
  );
}
