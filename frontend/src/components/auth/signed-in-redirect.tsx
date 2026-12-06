import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/data/session";

/** Sends a member who is already signed in on to their profile. Render inside <Suspense>. */
export async function SignedInRedirect({ to = "/me" }: { to?: string }) {
  const user = await getCurrentUser();
  if (user) redirect(to.startsWith("/") && !to.startsWith("//") ? to : "/me");
  return null;
}
