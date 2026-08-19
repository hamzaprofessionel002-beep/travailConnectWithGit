/**
 * Notifications service — stored as Firestore documents per user.
 *
 * Collection: `notifications`
 * Document shape:
 *   {
 *     userId: string,         // recipient
 *     type: "request"|"quote"|"promo"|"system",
 *     icon: string,
 *     title: string,
 *     message: string,
 *     urgent: boolean,
 *     read: boolean,
 *     link?: string,          // deep link path (e.g. /pro, /worker/xxx)
 *     meta?: Record<string, unknown>,
 *     createdAt: Timestamp,
 *   }
 *
 * All functions degrade to no-op / [] when Firebase isn't configured.
 */
import {
  addDoc,
  collection,
  doc,
  getDocs,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  updateDoc,
  where,
  writeBatch,
  limit as fbLimit,
  type QueryDocumentSnapshot,
  type Unsubscribe,
} from "firebase/firestore";
import { getDb, isFirebaseConfigured } from "./client";

export interface AppNotification {
  id: string;
  userId: string;
  type: "request" | "quote" | "promo" | "system";
  icon: string;
  title?: string;
  message: string;
  urgent: boolean;
  read: boolean;
  link?: string;
  meta?: Record<string, unknown>;
  createdAtMs: number;
}

export interface CreateNotificationInput {
  userId: string;
  type: AppNotification["type"];
  icon: string;
  title?: string;
  message: string;
  urgent?: boolean;
  link?: string;
  meta?: Record<string, unknown>;
}

function toMs(v: unknown): number {
  if (!v) return Date.now();
  if (typeof v === "object" && v !== null && "toMillis" in v) {
    try { return (v as { toMillis: () => number }).toMillis(); } catch { return Date.now(); }
  }
  return Date.now();
}

/** Subscribe to a user's notifications (realtime). Returns unsubscribe fn. */
export function subscribeToUserNotifications(
  userId: string,
  cb: (list: AppNotification[]) => void,
): Unsubscribe {
  if (!isFirebaseConfigured) {
    cb([]);
    return () => {};
  }
  const q = query(
    collection(getDb(), "notifications"),
    where("userId", "==", userId),
    orderBy("createdAt", "desc"),
    fbLimit(50),
  );
  return onSnapshot(
    q,
    (snap) => {
      const list: AppNotification[] = snap.docs.map((d) => {
        const data = d.data() as Record<string, unknown>;
        return {
          id: d.id,
          userId: String(data.userId ?? ""),
          type: (data.type as AppNotification["type"]) ?? "system",
          icon: String(data.icon ?? "🔔"),
          title: data.title as string | undefined,
          message: String(data.message ?? ""),
          urgent: Boolean(data.urgent),
          read: Boolean(data.read),
          link: data.link as string | undefined,
          meta: data.meta as Record<string, unknown> | undefined,
          createdAtMs: toMs(data.createdAt),
        };
      });
      cb(list);
    },
    (err) => {
      console.warn("subscribeToUserNotifications error", err);
      cb([]);
    },
  );
}

export async function createNotification(input: CreateNotificationInput): Promise<string | null> {
  if (!isFirebaseConfigured) return null;
  try {
    const ref = await addDoc(collection(getDb(), "notifications"), {
      ...input,
      urgent: input.urgent ?? false,
      read: false,
      createdAt: serverTimestamp(),
    });
    return ref.id;
  } catch (e) {
    console.warn("createNotification failed", e);
    return null;
  }
}

/** Bulk create — used when a request is sent to multiple pros. */
export async function createNotificationsBulk(items: CreateNotificationInput[]): Promise<number> {
  if (!isFirebaseConfigured || items.length === 0) return 0;
  try {
    const db = getDb();
    const batch = writeBatch(db);
    for (const item of items) {
      const ref = doc(collection(db, "notifications"));
      batch.set(ref, { ...item, urgent: item.urgent ?? false, read: false, createdAt: serverTimestamp() });
    }
    await batch.commit();
    return items.length;
  } catch (e) {
    console.warn("createNotificationsBulk failed", e);
    return 0;
  }
}

export async function markNotificationRead(id: string): Promise<void> {
  if (!isFirebaseConfigured) return;
  try {
    await updateDoc(doc(getDb(), "notifications", id), { read: true });
  } catch (e) {
    console.warn("markNotificationRead", e);
  }
}

export async function markAllNotificationsRead(userId: string): Promise<void> {
  if (!isFirebaseConfigured) return;
  try {
    const snap = await getDocs(
      query(collection(getDb(), "notifications"), where("userId", "==", userId), where("read", "==", false)),
    );
    const batch = writeBatch(getDb());
    snap.docs.forEach((d) => batch.update(d.ref, { read: true }));
    await batch.commit();
  } catch (e) {
    console.warn("markAllNotificationsRead", e);
  }
}

/**
 * Find pros (workers/companies) that should receive a notification.
 * Strategy: fetch from `workers` and `companies` collections filtered by category,
 * optionally further filtered by city for "proximity" mode.
 * Falls back to bundled static data when Firebase isn't available.
 */
export async function findProsForRequest(opts: {
  category: string;
  city?: string | null;
  proximity: boolean;
  limit?: number;
  location?: { lat: number; lng: number } | null;
  radiusKm?: number;
}): Promise<{ uid: string; kind: "worker" | "company"; fcmTokens: string[] }[]> {
  const { category, city, proximity, limit = 50, location = null, radiusKm = 25 } = opts;
  const dedupe = new Map<string, { uid: string; kind: "worker" | "company"; fcmTokens: string[] }>();

  const distanceKm = (a: { lat: number; lng: number }, b: { lat: number; lng: number }) => {
    const R = 6371;
    const dLat = ((b.lat - a.lat) * Math.PI) / 180;
    const dLng = ((b.lng - a.lng) * Math.PI) / 180;
    const s1 = Math.sin(dLat / 2);
    const s2 = Math.sin(dLng / 2);
    const aa = s1 * s1 + Math.cos((a.lat * Math.PI) / 180) * Math.cos((b.lat * Math.PI) / 180) * s2 * s2;
    return 2 * R * Math.atan2(Math.sqrt(aa), Math.sqrt(1 - aa));
  };

  const extract = (d: QueryDocumentSnapshot, fallbackKind?: "worker" | "company") => {
    const data = d.data() as Record<string, unknown>;
    const kind = (data.role as "worker" | "company") ?? fallbackKind;
    if (!kind || (kind !== "worker" && kind !== "company")) return null;
    const fcmTokens = Array.isArray(data.fcmTokens) ? data.fcmTokens.filter((v): v is string => typeof v === "string" && Boolean(v)) : [];
    // Category must always match
    if (data.category !== category) return null;
    // For proximity mode, also filter by city
    if (proximity && city) {
      const itemCity = (data.city as string) || "";
      const itemLocation = data.location as { lat?: unknown; lng?: unknown } | undefined;
      const cityMatch = itemCity.toLowerCase().trim() === city.toLowerCase().trim();
      const geoMatch = location && typeof itemLocation?.lat === "number" && typeof itemLocation?.lng === "number" && distanceKm(location, { lat: itemLocation.lat, lng: itemLocation.lng }) <= radiusKm;
      if (!cityMatch && !geoMatch) return null;
    }
    return { uid: d.id, kind, fcmTokens };
  };

  if (!isFirebaseConfigured) {
    const { workers } = await import("@/data/workers");
    const { companies } = await import("@/data/companies");
    const ws = workers
      .filter((w) => w.category === category && (!proximity || !city || w.city === city))
      .map((w) => ({ uid: w.id, kind: "worker" as const, fcmTokens: [] }));
    const cs = companies
      .filter((c) => c.category === category && (!proximity || !city || c.city === city))
      .map((c) => ({ uid: c.id, kind: "company" as const, fcmTokens: [] }));
    return [...ws, ...cs].slice(0, limit);
  }
  try {
    const db = getDb();
    const profilesQuery = query(
      collection(db, "profiles"),
      where("category", "==", category),
      where("role", "in", ["worker", "company"]),
    );
    const metaQuery = query(
      collection(db, "notifications_meta"),
      where("category", "==", category),
      where("role", "in", ["worker", "company"]),
      where("acceptNotifications", "==", true),
    );
    const profileSnap = await getDocs(profilesQuery);
    const metaSnap = await getDocs(metaQuery);
    for (const d of metaSnap.docs) {
      const item = extract(d);
      if (item) dedupe.set(item.uid, item);
    }
    for (const d of profileSnap.docs) {
      const item = extract(d);
      if (item) dedupe.set(item.uid, item);
    }
    const wq = query(collection(db, "workers"), where("category", "==", category));
    const cq = query(collection(db, "companies"), where("category", "==", category));
    const [ws, cs] = await Promise.all([getDocs(wq), getDocs(cq)]);
    for (const d of ws.docs) {
      const data = d.data() as Record<string, unknown>;
      const uid = (data.ownerUid as string) ?? d.id;
      if (dedupe.has(uid)) continue;
      const fcmTokens = Array.isArray(data.fcmTokens) ? data.fcmTokens.filter((v): v is string => typeof v === "string" && Boolean(v)) : [];
      if (proximity && city && (data.city as string || "").toLowerCase().trim() !== city.toLowerCase().trim()) continue;
      dedupe.set(uid, { uid, kind: "worker", fcmTokens });
    }
    for (const d of cs.docs) {
      const data = d.data() as Record<string, unknown>;
      const uid = (data.ownerUid as string) ?? d.id;
      if (dedupe.has(uid)) continue;
      const fcmTokens = Array.isArray(data.fcmTokens) ? data.fcmTokens.filter((v): v is string => typeof v === "string" && Boolean(v)) : [];
      if (proximity && city && (data.city as string || "").toLowerCase().trim() !== city.toLowerCase().trim()) continue;
      dedupe.set(uid, { uid, kind: "company", fcmTokens });
    }
    return Array.from(dedupe.values()).slice(0, limit);
  } catch (e) {
    console.warn("findProsForRequest", e);
    return [];
  }
}
