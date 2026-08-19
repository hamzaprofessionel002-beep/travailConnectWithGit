/**
 * Firestore data services — requests, quotes, profiles, workers, companies.
 *
 * Each helper is small and isolated so the rest of the app can stay
 * unchanged. Workers/companies use a hybrid strategy: try Firestore first,
 * fallback to bundled static data so the UI never breaks.
 */
import {
  addDoc,
  collection,
  doc,
  getDoc,
  getDocs,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  orderBy,
  limit as fbLimit,
  where,
  type DocumentData,
} from "firebase/firestore";

import { getDb, isFirebaseConfigured } from "./client";
import { workers as staticWorkers, type Worker } from "@/data/workers";
import { companies as staticCompanies, type Company } from "@/data/companies";

// ─────────────────────────────────────────────────────────────────────
// Requests
// ─────────────────────────────────────────────────────────────────────
export interface RequestInput {
  category: string;
  city: string;
  description: string;
  urgency: "urgent" | "normal";
  phone: string;
  userId?: string | null;
  userName?: string | null;
  photos?: string[];
  audience?: "proximity" | "all";
  notificationGenerated?: boolean;
  location?: { lat: number; lng: number } | null;
}

export async function createRequest(input: RequestInput): Promise<string> {
  if (!isFirebaseConfigured) {
    throw new Error("Firebase n'est pas configuré : la demande n'a pas pu être enregistrée.");
  }
  const ref = await addDoc(collection(getDb(), "requests"), {
    ...input,
    photos: input.photos ?? [],
    userName: input.userName ?? "",
    audience: input.audience ?? "proximity",
    notificationGenerated: input.notificationGenerated ?? false,
    location: input.location ?? null,
    status: "open",
    createdAt: serverTimestamp(),
  });
  return ref.id;
}

// ─────────────────────────────────────────────────────────────────────
// Quotes (with photo attachments)
// ─────────────────────────────────────────────────────────────────────
export interface QuoteInput {
  targetType: "worker" | "company";
  targetId: string;
  targetName: string;
  description: string;
  userId?: string | null;
  userName?: string | null;
  userPhone?: string | null;
  photos?: string[];
}

export async function createQuote(input: QuoteInput): Promise<string> {
  if (!isFirebaseConfigured) {
    throw new Error("Firebase n'est pas configuré : le devis n'a pas pu être envoyé.");
  }
  const ref = await addDoc(collection(getDb(), "quotes"), {
    ...input,
    photos: input.photos ?? [],
    status: "pending",
    createdAt: serverTimestamp(),
  });
  return ref.id;
}

// ─────────────────────────────────────────────────────────────────────
// Workers/Companies — hybrid (Firestore first, static fallback)
// ─────────────────────────────────────────────────────────────────────

/** Returns Firestore workers merged with the static seed (Firestore wins). */
export async function fetchWorkers(): Promise<Worker[]> {
  if (!isFirebaseConfigured) return staticWorkers;
  try {
    const db = getDb();
    // Fetch from workers collection (synced public listings)
    const snap = await getDocs(collection(db, "workers"));
    // Also fetch worker profiles directly
    const profileSnap = await getDocs(query(collection(db, "profiles"), where("role", "==", "worker")));

    const map = new Map<string, Worker>();
    for (const w of staticWorkers) map.set(w.id, w);
    // Workers collection
    for (const d of snap.docs) {
      map.set(d.id, { id: d.id, ...(d.data() as Omit<Worker, "id">) });
    }
    // Profiles as workers (fallback if syncPublicListing hasn't run yet)
    for (const d of profileSnap.docs) {
      if (map.has(d.id)) continue;
      const p = d.data() as Record<string, unknown>;
      if (!p.profession || !p.category) continue;
      map.set(d.id, {
        id: d.id,
        name: (p.displayName as string) || "Artisan",
        profession: (p.profession as string) || "",
        category: (p.category as string) || "",
        city: (p.city as string) || "Tunisie",
        rating: 0,
        reviewsCount: 0,
        experience: (p.experience as number) || 0,
        hourlyRate: (p.hourlyRate as number) || 0,
        available: p.available !== false,
        verified: false,
        phone: (p.phone as string) || "",
        avatar: (p.avatar as string) || `https://api.dicebear.com/9.x/personas/svg?seed=${d.id}`,
        skills: (p.skills as string[]) || [],
        portfolio: (p.portfolio as string[]) || [],
        bio: (p.bio as string) || "",
      });
    }
    return Array.from(map.values());
  } catch (err) {
    console.warn("fetchWorkers fallback to static:", err);
    return staticWorkers;
  }
}

export async function fetchCompanies(): Promise<Company[]> {
  if (!isFirebaseConfigured) return staticCompanies;
  try {
    const db = getDb();
    const snap = await getDocs(collection(db, "companies"));
    const profileSnap = await getDocs(query(collection(db, "profiles"), where("role", "==", "company")));

    const map = new Map<string, Company>();
    for (const c of staticCompanies) map.set(c.id, c);
    for (const d of snap.docs) {
      map.set(d.id, { id: d.id, ...(d.data() as Omit<Company, "id">) });
    }
    // Profiles as companies
    for (const d of profileSnap.docs) {
      if (map.has(d.id)) continue;
      const p = d.data() as Record<string, unknown>;
      if (!p.companyName || !p.category) continue;
      map.set(d.id, {
        id: d.id,
        name: (p.companyName as string) || "Entreprise",
        logo: (p.avatar as string) || `https://api.dicebear.com/9.x/initials/svg?seed=${d.id}`,
        cover: ((p.portfolio as string[]) || [])[0] || `https://picsum.photos/seed/${d.id}/800/400`,
        category: (p.category as string) || "",
        city: (p.city as string) || "Tunisie",
        rating: 0,
        reviewsCount: 0,
        yearsExperience: (p.yearsExperience as number) || 0,
        teamSize: (p.teamSize as number) || 1,
        available: true,
        responseTime: (p.responseTime as string) || "—",
        priceRange: (p.priceRange as string) || "—",
        verified: false,
        phone: (p.phone as string) || "",
        description: (p.description as string) || "",
        services: [],
        portfolio: (p.portfolio as string[]) || [],
      });
    }
    return Array.from(map.values());
  } catch (err) {
    console.warn("fetchCompanies fallback to static:", err);
    return staticCompanies;
  }
}

export async function fetchWorkerById(id: string): Promise<Worker | null> {
  if (isFirebaseConfigured) {
    try {
      // Try workers collection first
      const snap = await getDoc(doc(getDb(), "workers", id));
      if (snap.exists()) return { id: snap.id, ...(snap.data() as Omit<Worker, "id">) };
      // Fallback to profiles collection
      const profileSnap = await getDoc(doc(getDb(), "profiles", id));
      if (profileSnap.exists()) {
        const p = profileSnap.data() as Record<string, unknown>;
        if (p.role === "worker" || p.profession) {
          return {
            id,
            name: (p.displayName as string) || "Artisan",
            profession: (p.profession as string) || "",
            category: (p.category as string) || "",
            city: (p.city as string) || "Tunisie",
            rating: 0,
            reviewsCount: 0,
            experience: (p.experience as number) || 0,
            hourlyRate: (p.hourlyRate as number) || 0,
            available: p.available !== false,
            verified: false,
            phone: (p.phone as string) || "",
            avatar: (p.avatar as string) || `https://api.dicebear.com/9.x/personas/svg?seed=${id}`,
            skills: (p.skills as string[]) || [],
            portfolio: (p.portfolio as string[]) || [],
            bio: (p.bio as string) || "",
          };
        }
      }
    } catch (err) {
      console.warn("fetchWorkerById fallback to static:", err);
    }
  }
  return staticWorkers.find((w) => w.id === id) ?? null;
}

export async function fetchCompanyById(id: string): Promise<Company | null> {
  if (isFirebaseConfigured) {
    try {
      const snap = await getDoc(doc(getDb(), "companies", id));
      if (snap.exists()) return { id: snap.id, ...(snap.data() as Omit<Company, "id">) };
      // Fallback to profiles collection
      const profileSnap = await getDoc(doc(getDb(), "profiles", id));
      if (profileSnap.exists()) {
        const p = profileSnap.data() as Record<string, unknown>;
        if (p.role === "company" || p.companyName) {
          return {
            id,
            name: (p.companyName as string) || (p.displayName as string) || "Entreprise",
            logo: (p.avatar as string) || `https://api.dicebear.com/9.x/initials/svg?seed=${id}`,
            cover: ((p.portfolio as string[]) || [])[0] || `https://picsum.photos/seed/${id}/800/400`,
            category: (p.category as string) || "",
            city: (p.city as string) || "Tunisie",
            rating: 0,
            reviewsCount: 0,
            yearsExperience: (p.yearsExperience as number) || 0,
            teamSize: (p.teamSize as number) || 1,
            available: true,
            responseTime: (p.responseTime as string) || "—",
            priceRange: (p.priceRange as string) || "—",
            verified: false,
            phone: (p.phone as string) || "",
            description: (p.description as string) || "",
            services: [],
            portfolio: (p.portfolio as string[]) || [],
          };
        }
      }
    } catch (err) {
      console.warn("fetchCompanyById fallback to static:", err);
    }
  }
  return staticCompanies.find((c) => c.id === id) ?? null;
}

/** Save (create or update) a worker doc in Firestore (id = doc id). */
export async function upsertWorker(worker: Worker): Promise<void> {
  if (!isFirebaseConfigured) throw new Error("Firebase non configuré.");
  await setDoc(doc(getDb(), "workers", worker.id), worker, { merge: true });
}

export async function upsertCompany(company: Company): Promise<void> {
  if (!isFirebaseConfigured) throw new Error("Firebase non configuré.");
  await setDoc(doc(getDb(), "companies", company.id), company, { merge: true });
}

export async function deleteWorker(id: string): Promise<void> {
  if (!isFirebaseConfigured) return;
  const { deleteDoc } = await import("firebase/firestore");
  await deleteDoc(doc(getDb(), "workers", id));
}
export async function deleteCompany(id: string): Promise<void> {
  if (!isFirebaseConfigured) return;
  const { deleteDoc } = await import("firebase/firestore");
  await deleteDoc(doc(getDb(), "companies", id));
}

// ─────────────────────────────────────────────────────────────────────
// Quotes/Requests by user
// ─────────────────────────────────────────────────────────────────────
export async function fetchUserRequests(userId: string) {
  if (!isFirebaseConfigured) return [];
  try {
    const snap = await getDocs(query(collection(getDb(), "requests"), where("userId", "==", userId)));
    return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
  } catch (e) {
    console.warn("fetchUserRequests", e);
    return [];
  }
}

export async function fetchRequestsForPro(opts: { category?: string | null; city?: string | null; limit?: number } = {}) {
  if (!isFirebaseConfigured) return [];
  try {
    const ref = collection(getDb(), "requests");
    const clauses = [];
    if (opts.category) clauses.push(where("category", "==", opts.category));
    if (opts.city) clauses.push(where("city", "==", opts.city));
    clauses.push(orderBy("createdAt", "desc"));
    clauses.push(fbLimit(opts.limit ?? 20));
    const snap = await getDocs(query(ref, ...clauses));
    return snap.docs.map((d) => ({ id: d.id, ...d.data() } as { id: string; [k: string]: unknown }));
  } catch (e) {
    console.warn("fetchRequestsForPro", e);
    return [];
  }
}

export async function fetchUserQuotes(userId: string) {
  if (!isFirebaseConfigured) return [];
  try {
    const snap = await getDocs(query(collection(getDb(), "quotes"), where("userId", "==", userId)));
    return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
  } catch (e) {
    console.warn("fetchUserQuotes", e);
    return [];
  }
}

export async function fetchQuotesForTarget(targetType: "worker" | "company", targetId: string) {
  if (!isFirebaseConfigured) return [];
  try {
    const snap = await getDocs(
      query(
        collection(getDb(), "quotes"),
        where("targetType", "==", targetType),
        where("targetId", "==", targetId),
      ),
    );
    return snap.docs.map((d) => ({ id: d.id, ...d.data() } as { id: string; [k: string]: unknown }));
  } catch (e) {
    console.warn("fetchQuotesForTarget", e);
    return [];
  }
}

/** Generic helper (used by the seed script + admin tooling). */
export async function listCollection<T = DocumentData>(
  name: string,
  opts: { limit?: number; orderField?: string; whereClauses?: [string, "==" | ">" | "<" | ">=" | "<=", unknown][] } = {},
): Promise<T[]> {
  if (!isFirebaseConfigured) return [];
  const ref = collection(getDb(), name);
  const clauses = [];
  if (opts.whereClauses) for (const w of opts.whereClauses) clauses.push(where(w[0], w[1], w[2]));
  if (opts.orderField) clauses.push(orderBy(opts.orderField));
  if (opts.limit) clauses.push(fbLimit(opts.limit));
  const q = clauses.length ? query(ref, ...clauses) : ref;
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }) as T);
}

// ─────────────────────────────────────────────────────────────────────
// Quote responses (pro → client) & accept/reject
// ─────────────────────────────────────────────────────────────────────
export interface QuoteResponse {
  amount: number;          // TND
  delayDays: number;       // estimated days to complete
  conditions?: string;     // free text
  message?: string;        // optional message
}

export async function respondToQuote(quoteId: string, response: QuoteResponse): Promise<void> {
  if (!isFirebaseConfigured) throw new Error("Firebase non configuré.");
  await updateDoc(doc(getDb(), "quotes", quoteId), {
    response,
    status: "responded",
    respondedAt: serverTimestamp(),
  });
}

export async function setQuoteStatus(
  quoteId: string,
  status: "pending" | "responded" | "accepted" | "rejected" | "completed",
): Promise<void> {
  if (!isFirebaseConfigured) throw new Error("Firebase non configuré.");
  await updateDoc(doc(getDb(), "quotes", quoteId), {
    status,
    statusUpdatedAt: serverTimestamp(),
  });
}

export async function fetchQuoteById(quoteId: string) {
  if (!isFirebaseConfigured) return null;
  try {
    const snap = await getDoc(doc(getDb(), "quotes", quoteId));
    if (!snap.exists()) return null;
    return { id: snap.id, ...snap.data() } as { id: string; [k: string]: unknown };
  } catch (e) {
    console.warn("fetchQuoteById", e);
    return null;
  }
}

export async function updateQuote(quoteId: string, patch: { description?: string; photos?: string[] }) {
  if (!isFirebaseConfigured) throw new Error("Firebase non configuré.");
  await updateDoc(doc(getDb(), "quotes", quoteId), { ...patch, statusUpdatedAt: serverTimestamp() });
}

export async function deleteQuote(quoteId: string) {
  if (!isFirebaseConfigured) throw new Error("Firebase non configuré.");
  const { deleteDoc } = await import("firebase/firestore");
  await deleteDoc(doc(getDb(), "quotes", quoteId));
}

export async function updateRequest(requestId: string, patch: { description?: string; category?: string; city?: string; urgency?: "urgent" | "normal" }) {
  if (!isFirebaseConfigured) throw new Error("Firebase non configuré.");
  await updateDoc(doc(getDb(), "requests", requestId), { ...patch, statusUpdatedAt: serverTimestamp() });
}

export async function deleteRequest(requestId: string) {
  if (!isFirebaseConfigured) throw new Error("Firebase non configuré.");
  const { deleteDoc } = await import("firebase/firestore");
  await deleteDoc(doc(getDb(), "requests", requestId));
}

export async function fetchQuotesForRequest(requestId: string) {
  if (!isFirebaseConfigured) return [];
  try {
    const snap = await getDocs(query(collection(getDb(), "quotes"), where("requestId", "==", requestId)));
    return snap.docs.map((d) => ({ id: d.id, ...d.data() } as { id: string; [k: string]: unknown }));
  } catch (e) {
    console.warn("fetchQuotesForRequest", e);
    return [];
  }
}

// ─────────────────────────────────────────────────────────────────────
// Appointments (planning of accepted quotes / direct bookings)
// ─────────────────────────────────────────────────────────────────────
export interface AppointmentInput {
  quoteId?: string | null;
  proId: string;             // worker or company uid
  proType: "worker" | "company";
  proName: string;
  clientId: string;
  clientName?: string | null;
  clientPhone?: string | null;
  category?: string | null;
  description?: string | null;
  scheduledAt: number;       // ms timestamp
  amount?: number | null;
  address?: string | null;
}

export async function createAppointment(input: AppointmentInput): Promise<string> {
  if (!isFirebaseConfigured) throw new Error("Firebase non configuré.");
  const ref = await addDoc(collection(getDb(), "appointments"), {
    ...input,
    status: "scheduled",
    createdAt: serverTimestamp(),
  });
  return ref.id;
}

export async function fetchUserAppointments(userId: string) {
  if (!isFirebaseConfigured) return [];
  try {
    const snap = await getDocs(query(collection(getDb(), "appointments"), where("clientId", "==", userId)));
    return snap.docs.map((d) => ({ id: d.id, ...d.data() } as { id: string; [k: string]: unknown }));
  } catch (e) {
    console.warn("fetchUserAppointments", e);
    return [];
  }
}

export async function fetchProAppointments(proId: string) {
  if (!isFirebaseConfigured) return [];
  try {
    const snap = await getDocs(query(collection(getDb(), "appointments"), where("proId", "==", proId)));
    return snap.docs.map((d) => ({ id: d.id, ...d.data() } as { id: string; [k: string]: unknown }));
  } catch (e) {
    console.warn("fetchProAppointments", e);
    return [];
  }
}

export async function updateAppointmentStatus(
  id: string,
  status: "scheduled" | "in_progress" | "completed" | "cancelled",
): Promise<void> {
  if (!isFirebaseConfigured) throw new Error("Firebase non configuré.");
  await updateDoc(doc(getDb(), "appointments", id), {
    status,
    statusUpdatedAt: serverTimestamp(),
  });
}

export async function rescheduleAppointment(id: string, scheduledAt: number): Promise<void> {
  if (!isFirebaseConfigured) throw new Error("Firebase non configuré.");
  await updateDoc(doc(getDb(), "appointments", id), {
    scheduledAt,
    statusUpdatedAt: serverTimestamp(),
  });
}
