import { getHeaderIdentity } from "@/lib/data/session";
import { AccountCircle } from "./account-circle";

/** Reads the session at request time, so it must sit inside <Suspense> in the header. */
export async function AccountSlot() {
  const who = await getHeaderIdentity();
  return who ? <AccountCircle state="member" name={who.name} /> : <AccountCircle state="guest" />;
}
