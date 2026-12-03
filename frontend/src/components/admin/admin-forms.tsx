"use client";

import { useActionState, useId } from "react";
import { saveAnnouncement, saveEvent } from "@/lib/actions";
import type { FormState } from "@/lib/types";

type Field =
  | { name: string; label: string; type: "text" | "number" | "datetime-local"; hint?: string; required?: boolean }
  | { name: string; label: string; type: "textarea"; hint?: string; rows?: number; required?: boolean }
  | { name: string; label: string; type: "select"; options: { value: string; label: string }[]; required?: boolean }
  | { name: string; label: string; type: "checkbox"; hint?: string };

type Values = Record<string, string>;

function AdminForm({
  action,
  fields,
  initial,
  submitLabel,
}: {
  action: (prev: FormState, formData: FormData) => Promise<FormState>;
  fields: Field[];
  initial: Values;
  submitLabel: string;
}) {
  const [state, formAction, pending] = useActionState(action, null);
  const uid = useId();
  const errors = state && !state.ok ? (state.fields ?? {}) : {};
  // After a failed save React resets the form, so refill from the echoed values.
  const values = state && !state.ok && state.values ? state.values : initial;
  const key = state && !state.ok ? JSON.stringify(state.values ?? {}) + state.error : "initial";

  return (
    <form action={formAction} noValidate className="grid gap-4" key={key}>
      {initial.id && <input type="hidden" name="id" value={initial.id} />}
      <div className="grid gap-4 sm:grid-cols-2">
        {fields.map((f) => {
          const id = `${uid}-${f.name}`;
          const err = errors[f.name];
          const wide = f.type === "textarea" ? "sm:col-span-2" : "";
          if (f.type === "checkbox") {
            return (
              <label key={f.name} htmlFor={id} className="flex items-center gap-3 font-semibold">
                <input id={id} type="checkbox" name={f.name} defaultChecked={values[f.name] === "on"} className="size-5" />
                {f.label}
              </label>
            );
          }
          const common = {
            id,
            name: f.name,
            required: f.required,
            className: "field-input",
            "aria-invalid": err ? true : undefined,
            "aria-describedby": err ? `${id}-err` : undefined,
            defaultValue: values[f.name] ?? "",
          } as const;
          return (
            <div key={f.name} className={wide}>
              <label htmlFor={id} className="mb-1.5 block font-semibold">
                {f.label}
              </label>
              {f.type === "textarea" ? (
                <textarea {...common} rows={f.rows ?? 4} />
              ) : f.type === "select" ? (
                <select {...common}>
                  {f.options.map((o) => (
                    <option key={o.value} value={o.value}>
                      {o.label}
                    </option>
                  ))}
                </select>
              ) : (
                <input {...common} type={f.type} min={f.type === "number" ? 1 : undefined} />
              )}
              {"hint" in f && f.hint && <p className="mt-1 text-sm opacity-75">{f.hint}</p>}
              {err && (
                <p id={`${id}-err`} className="mt-1 text-sm font-semibold text-[#b3001b]">
                  {err}
                </p>
              )}
            </div>
          );
        })}
      </div>
      {state && (
        <p role={state.ok ? "status" : "alert"} className={state.ok ? "font-semibold" : "font-semibold text-[#8a0015]"}>
          {state.ok ? state.data.message : state.error}
        </p>
      )}
      <div>
        <button type="submit" className="btn btn-paper" disabled={pending} aria-disabled={pending}>
          {pending ? "Saving..." : submitLabel}
        </button>
      </div>
    </form>
  );
}

const eventFields: Field[] = [
  { name: "title", label: "Title", type: "text", required: true },
  { name: "slug", label: "Slug", type: "text", required: true, hint: "Used in the address, like delhi-speakers-meetup." },
  {
    name: "kind",
    label: "Kind",
    type: "select",
    options: [
      { value: "competition", label: "Competition" },
      { value: "workshop", label: "Workshop" },
      { value: "challenge", label: "Challenge" },
      { value: "meetup", label: "Meetup" },
    ],
  },
  { name: "startsAt", label: "Starts (India time)", type: "datetime-local", required: true },
  { name: "city", label: "City", type: "text", required: true, hint: "Write Online for online events." },
  {
    name: "format",
    label: "Format",
    type: "select",
    options: [
      { value: "Online", label: "Online" },
      { value: "In person", label: "In person" },
    ],
  },
  { name: "capacity", label: "Capacity", type: "number", hint: "Leave empty for no limit." },
  {
    name: "status",
    label: "Status",
    type: "select",
    options: [
      { value: "draft", label: "Draft, hidden" },
      { value: "published", label: "Published" },
      { value: "cancelled", label: "Cancelled, hidden" },
    ],
  },
  { name: "summary", label: "Summary", type: "textarea", rows: 2 },
  { name: "details", label: "Details", type: "textarea", rows: 4, hint: "One point per line." },
  { name: "sample", label: "Mark as sample content", type: "checkbox" },
];

export function EventForm({ initial }: { initial?: Values }) {
  return (
    <AdminForm
      action={saveEvent}
      fields={eventFields}
      initial={initial ?? { kind: "meetup", format: "Online", status: "draft" }}
      submitLabel={initial?.id ? "Save event" : "Create event"}
    />
  );
}

const announcementFields: Field[] = [
  { name: "title", label: "Title", type: "text", required: true },
  { name: "body", label: "Body", type: "textarea", rows: 3, required: true },
  { name: "published", label: "Published", type: "checkbox" },
  { name: "sample", label: "Mark as sample content", type: "checkbox" },
];

export function AnnouncementForm({ initial }: { initial?: Values }) {
  return (
    <AdminForm
      action={saveAnnouncement}
      fields={announcementFields}
      initial={initial ?? { published: "on" }}
      submitLabel={initial?.id ? "Save announcement" : "Post announcement"}
    />
  );
}
