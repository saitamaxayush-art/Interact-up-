import Link from "next/link";
import { ActionForm } from "@/components/forms/form-kit";
import { signUp } from "@/lib/actions";

export function SignUpForm() {
  return (
    <ActionForm
      action={signUp}
      title="Create your account"
      intro="Free, always. We use your email only to sign you in and send your confirmation link."
      submitLabel="Create account"
      fields={[
        { name: "name", label: "Full name", required: true, autoComplete: "name", hint: "Printed on any streak certificate you earn." },
        { name: "email", label: "Email", type: "email", required: true, autoComplete: "email" },
        { name: "password", label: "Password", type: "password", required: true, autoComplete: "new-password", hint: "At least 8 characters, with letters and a number." },
        { name: "confirmPassword", label: "Type the password again", type: "password", required: true, autoComplete: "new-password" },
      ]}
      footer={
        <span>
          Already have an account?{" "}
          <Link href="/login" className="font-semibold underline underline-offset-4">
            Sign in
          </Link>
        </span>
      }
    />
  );
}
