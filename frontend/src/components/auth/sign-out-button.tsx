import { signOut } from "@/lib/actions";

/** Plain form so signing out works before JavaScript loads. */
export function SignOutButton({ className }: { className?: string }) {
  return (
    <form action={signOut}>
      <button type="submit" className={`btn btn-ghost ${className ?? ""}`}>
        Sign out
      </button>
    </form>
  );
}
