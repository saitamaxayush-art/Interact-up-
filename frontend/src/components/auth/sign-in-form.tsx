import { ActionForm } from "@/components/forms/form-kit";
import { signIn } from "@/lib/actions";

export function SignInForm({ next }: { next?: string }) {
  return (
    <ActionForm
      action={signIn}
      title="Sign in"
      submitLabel="Sign in"
      hidden={next ? { next } : undefined}
      fields={[
        { name: "email", label: "Email", type: "email", required: true, autoComplete: "email" },
        { name: "password", label: "Password", type: "password", required: true, autoComplete: "current-password" },
      ]}
    />
  );
}
