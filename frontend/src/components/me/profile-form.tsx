"use client";

import { useActionState, useEffect, useId } from "react";
import { useRouter } from "next/navigation";
import { updateProfile } from "@/lib/actions";

/** Name, college and leaderboard visibility. Refreshes the page after a save so the header updates. */
export function ProfileForm({ fullName, college, showOnLeaderboard }: { fullName: string; college: string; showOnLeaderboard: boolean }) {
  const [state, action, pending] = useActionState(updateProfile, null);
  const router = useRouter();
  const id = useId();
  const errors = state && !state.ok ? (state.fields ?? {}) : {};
  const values = state && !state.ok && state.values ? state.values : null;

  useEffect(() => {
    if (state?.ok) router.refresh();
  }, [state, router]);

  return (
    <form action={action} noValidate className="grid gap-4 sm:grid-cols-2" key={state && !state.ok ? JSON.stringify(state.values) : "form"}>
      <div>
        <label htmlFor={`${id}-name`} className="mb-1.5 block font-semibold">
          Your name
        </label>
        <input id={`${id}-name`} name="fullName" className="field-input" autoComplete="name" defaultValue={values?.fullName ?? fullName} aria-invalid={errors.fullName ? true : undefined} />
        {errors.fullName && <p className="mt-1 text-sm font-semibold text-[#b3001b]">{errors.fullName}</p>}
        <p className="mt-1 text-sm opacity-75">Printed on your certificates.</p>
      </div>
      <div>
        <label htmlFor={`${id}-college`} className="mb-1.5 block font-semibold">
          College <span className="font-normal opacity-70">(optional)</span>
        </label>
        <input id={`${id}-college`} name="college" className="field-input" defaultValue={values?.college ?? college} />
      </div>
      <label className="flex items-start gap-3 sm:col-span-2">
        <input type="checkbox" name="showOnLeaderboard" className="mt-1 size-5" defaultChecked={values ? values.showOnLeaderboard === "on" : showOnLeaderboard} />
        <span>
          <span className="font-semibold">Show me on the leaderboard</span>
          <span className="block text-sm opacity-75">Only your first name, last initial, college, badge count and streak are shown.</span>
        </span>
      </label>
      <div className="flex flex-wrap items-center gap-4 sm:col-span-2">
        <button type="submit" className="btn btn-paper" disabled={pending} aria-disabled={pending}>
          {pending ? "Saving..." : "Save profile"}
        </button>
        {state && (
          <p role={state.ok ? "status" : "alert"} className={state.ok ? "font-semibold" : "font-semibold text-[#8a0015]"}>
            {state.ok ? state.data.message : state.error}
          </p>
        )}
      </div>
    </form>
  );
}
