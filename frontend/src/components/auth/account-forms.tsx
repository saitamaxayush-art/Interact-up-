import Link from "next/link";
import { ActionForm } from "@/components/forms/form-kit";
import { requestPasswordReset, resendConfirmation, updatePassword } from "@/lib/actions";

export function ForgotPasswordForm() {
  return (
    <ActionForm
      action={requestPasswordReset}
      title="Reset your password"
      intro="Enter the email you signed up with and we'll send a link to choose a new password."
      submitLabel="Send reset link"
      fields={[{ name: "email", label: "Email", type: "email", required: true, autoComplete: "email" }]}
      footer={
        <Link href="/login" className="font-semibold underline underline-offset-4">
          Back to sign in
        </Link>
      }
    />
  );
}

export function ResendConfirmationForm() {
  return (
    <ActionForm
      action={resendConfirmation}
      title="Resend the confirmation email"
      submitLabel="Resend link"
      fields={[{ name: "email", label: "Email", type: "email", required: true, autoComplete: "email" }]}
    />
  );
}

export function NewPasswordForm() {
  return (
    <ActionForm
      action={updatePassword}
      title="Choose a new password"
      submitLabel="Save new password"
      fields={[
        { name: "password", label: "New password", type: "password", required: true, autoComplete: "new-password", hint: "At least 8 characters, with letters and a number." },
        { name: "confirmPassword", label: "Type it again", type: "password", required: true, autoComplete: "new-password" },
      ]}
      footer={
        <Link href="/me" className="font-semibold underline underline-offset-4">
          Go to your profile
        </Link>
      }
    />
  );
}
