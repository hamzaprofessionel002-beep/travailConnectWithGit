/**
 * Admin helpers — role detection + audit logging.
 * The bootstrap admin email is recognized even before the Firestore role
 * field is set, so the very first login of `admin@travailconnect.com`
 * upgrades the profile and gains access.
 */
import { addDoc, collection, doc, serverTimestamp, setDoc } from "firebase/firestore";
import { getDb } from "@/integrations/firebase/client";
import type { AuthProfile } from "@/integrations/firebase/auth-context";
import type { User } from "firebase/auth";

export const ADMIN_BOOTSTRAP_EMAIL = "admin@travailconnect.com";

export function isAdmin(user: User | null, profile: AuthProfile | null): boolean {
  if (!user) return false;
  if (profile?.role === "admin") return true;
  return (user.email ?? "").toLowerCase() === ADMIN_BOOTSTRAP_EMAIL;
}

/** Make sure the bootstrap admin has role=admin in Firestore. */
export async function ensureAdminRole(user: User, profile: AuthProfile | null): Promise<void> {
  if (!user) return;
  const isBootstrap = (user.email ?? "").toLowerCase() === ADMIN_BOOTSTRAP_EMAIL;
  if (!isBootstrap) return;
  if (profile?.role === "admin") return;
  await setDoc(
    doc(getDb(), "profiles", user.uid),
    { role: "admin", status: "active", updatedAt: serverTimestamp() },
    { merge: true },
  );
}

/** Append an audit log entry visible in the admin Logs page. */
export async function logAdminAction(
  actor: { uid: string; email: string | null },
  action: string,
  target?: { type: string; id: string; label?: string },
  meta?: Record<string, unknown>,
): Promise<void> {
  try {
    await addDoc(collection(getDb(), "admin_logs"), {
      actorUid: actor.uid,
      actorEmail: actor.email ?? null,
      action,
      target: target ?? null,
      meta: meta ?? null,
      createdAt: serverTimestamp(),
    });
  } catch (e) {
    console.warn("logAdminAction failed", e);
  }
}