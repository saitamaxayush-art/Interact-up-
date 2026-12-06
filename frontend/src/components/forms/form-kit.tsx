"use client";

import { AnimatePresence, motion } from "motion/react";
import { useActionState, useEffect, useId, useRef, useState, type ReactNode } from "react";
import { Eye, EyeOff } from "lucide-react";
import { play } from "@/lib/sound";
import { useFormStatus } from "react-dom";
import type { FormState } from "@/lib/types";
import { warmUp } from "@/lib/actions";
import { StarBadge } from "@/components/art/stickers";

type Action = (prev: FormState, formData: FormData) => Promise<FormState>;

type FieldDef =
  | { name: string; label: string; type?: "text" | "email" | "password"; required?: boolean; autoComplete?: string; hint?: string; placeholder?: string }
  | { name: string; label: string; type: "textarea"; required?: boolean; hint?: string; rows?: number; placeholder?: string }
  | { name: string; label: string; type: "select"; required?: boolean; hint?: string; options: { value: string; label: string }[] };

function Submit({ children }: { children: ReactNode }) {
  const { pending } = useFormStatus();
  return (
    <button type="submit" className="btn btn-paper text-lg" disabled={pending} aria-disabled={pending}>
      {pending ? "Sending..." : children}
    </button>
  );
}

function Field({ f, error, id, value }: { f: FieldDef; error?: string; id: string; value?: string }) {
  const fid = `${id}-${f.name}`;
  const describedBy = [f.hint ? `${fid}-hint` : "", error ? `${fid}-err` : ""].filter(Boolean).join(" ") || undefined;
  const common = {
    id: fid,
    name: f.name,
    required: f.required,
    "aria-invalid": error ? true : undefined,
    "aria-describedby": describedBy,
    className: "field-input",
  } as const;
  return (
    <div>
      <label htmlFor={fid} className="mb-1.5 block font-semibold">
        {f.label}
        {!f.required && <span className="font-normal opacity-70"> (optional)</span>}
      </label>
      {f.type === "textarea" ? (
        <textarea {...common} rows={f.rows ?? 5} placeholder={f.placeholder} defaultValue={value} />
      ) : f.type === "select" ? (
        <select {...common} defaultValue={value ?? ""}>
          <option value="" disabled>
            Choose one
          </option>
          {f.options.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
      ) : f.type === "password" ? (
        <PasswordInput common={common} autoComplete={f.autoComplete} placeholder={f.placeholder} />
      ) : (
        <input {...common} type={f.type ?? "text"} autoComplete={f.autoComplete} placeholder={f.placeholder} defaultValue={value} />
      )}
      {f.hint && (
        <p id={`${fid}-hint`} className="mt-1 text-sm opacity-75">
          {f.hint}
        </p>
      )}
      {error && (
        <p id={`${fid}-err`} className="mt-1 text-sm font-semibold text-[#b3001b]">
          {error}
        </p>
      )}
    </div>
  );
}

/** A password box with a show/hide switch. Never refilled after an error. */
function PasswordInput({ common, autoComplete, placeholder }: { common: Record<string, unknown>; autoComplete?: string; placeholder?: string }) {
  const [shown, setShown] = useState(false);
  return (
    <div className="relative">
      <input {...common} type={shown ? "text" : "password"} autoComplete={autoComplete} placeholder={placeholder} className="field-input pr-12" />
      <button
        type="button"
        onClick={() => setShown((v) => !v)}
        aria-pressed={shown}
        className="absolute top-1/2 right-2 grid size-9 -translate-y-1/2 place-items-center rounded-md opacity-75 hover:opacity-100"
      >
        {shown ? <EyeOff aria-hidden className="size-5" /> : <Eye aria-hidden className="size-5" />}
        <span className="sr-only">{shown ? "Hide password" : "Show password"}</span>
      </button>
    </div>
  );
}

/**
 * Card-style form wired to a Server Action through useActionState.
 * Errors appear inline per field; success swaps the form for a confirmation sticker.
 */
export function ActionForm({
  action,
  fields,
  hidden,
  submitLabel,
  title,
  intro,
  className,
  footer,
}: {
  action: Action;
  fields: FieldDef[];
  hidden?: Record<string, string>;
  submitLabel: string;
  title?: string;
  intro?: string;
  className?: string;
  /** Links under the submit button, like "Forgot your password?". */
  footer?: ReactNode;
}) {
  const [state, formAction] = useActionState(action, null);
  const id = useId();
  // The first touch of any field wakes the server, so pressing submit is not a cold start.
  const warmed = useRef(false);
  const warmOnce = () => {
    if (warmed.current) return;
    warmed.current = true;
    void warmUp().catch(() => {});
  };
  const fieldsErr = state && !state.ok ? state.fields ?? {} : {};
  const values = state && !state.ok ? state.values ?? {} : {};
  useEffect(() => {
    if (state) play(state.ok ? "chime" : "drop");
  }, [state]);
  // Remount fields after each failed attempt so defaultValue refills what React's form reset cleared.
  const attempt = state && !state.ok ? JSON.stringify(values) + state.error : "fresh";

  return (
    <div className={`card relative p-6 sm:p-8 ${className ?? ""}`}>
      <AnimatePresence mode="wait" initial={false}>
        {state?.ok ? (
          <motion.div
            key="done"
            initial={{ scale: 0.8, rotate: -6, opacity: 0 }}
            animate={{ scale: 1, rotate: 0, opacity: 1 }}
            transition={{ type: "spring", stiffness: 260, damping: 16 }}
            className="flex flex-col items-center py-8 text-center"
            role="status"
          >
            <StarBadge className="w-32" bg="var(--accent)" fg="#1b1714" label="GOT IT" />
            <p className="display-soft mt-5 text-2xl">{state.data.message}</p>
          </motion.div>
        ) : (
          <motion.form key="form" action={formAction} onFocusCapture={warmOnce} noValidate className="grid gap-5" exit={{ opacity: 0, y: -10 }}>
            {title && <h3 className="display text-4xl">{title}</h3>}
            {intro && <p className="-mt-2 opacity-85">{intro}</p>}
            {hidden && Object.entries(hidden).map(([k, v]) => <input key={k} type="hidden" name={k} value={v} />)}
            {/* Honeypot, invisible to people. */}
            <div aria-hidden className="absolute -left-[9999px] h-px w-px overflow-hidden">
              <label>
                Company website
                <input type="text" name="company_website" tabIndex={-1} autoComplete="off" />
              </label>
            </div>
            {fields.map((f) => (
              <Field key={`${f.name}-${attempt}`} f={f} error={fieldsErr[f.name]} id={id} value={values[f.name]} />
            ))}
            {state && !state.ok && (
              <p role="alert" className="rounded-md border-2 border-[#b3001b] bg-[#b3001b]/10 p-3 font-semibold text-[#8a0015]">
                {state.error}
              </p>
            )}
            <div>
              <Submit>{submitLabel}</Submit>
            </div>
            {footer && <div className="text-sm">{footer}</div>}
          </motion.form>
        )}
      </AnimatePresence>
    </div>
  );
}
