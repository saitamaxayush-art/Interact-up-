import { ActionForm } from "@/components/forms/form-kit";
import { signUp } from "@/lib/actions";

export function SignUpForm() {
  return (
    <ActionForm
      action={signUp}
      title="Create your account"
      intro="Free, always. We use your email only to sign you in."
      submitLabel="Create account"
      fields={[
        { name: "name", label: "Full name", required: true, autoComplete: "name", hint: "Printed on any streak certificate you earn." },
        { name: "email", label: "Email", type: "email", required: true, autoComplete: "email" },
        { name: "password", label: "Password", type: "password", required: true, autoComplete: "new-password", hint: "At least 8 characters." },
      ]}
    />
  );
}
