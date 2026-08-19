/**
 * Client-side throttle — best-effort UX guard.
 * The authoritative check runs server-side in functions/src/index.ts (throttleRequest).
 */
import { collection, getDocs, query, where, Timestamp } from "firebase/firestore";
import { getDb } from "@/integrations/firebase/client";

export const REQUESTS_PER_HOUR_LIMIT = 5;

export async function canCreateRequest(clientId: string): Promise<{ ok: boolean; count: number }> {
  const oneHourAgo = Timestamp.fromMillis(Date.now() - 60 * 60 * 1000);
  const q = query(
    collection(getDb(), "requests"),
    where("clientId", "==", clientId),
    where("createdAt", ">=", oneHourAgo),
  );
  const snap = await getDocs(q);
  return { ok: snap.size < REQUESTS_PER_HOUR_LIMIT, count: snap.size };
}
