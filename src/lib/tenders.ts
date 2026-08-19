/**
 * Appels d'offres B2B (Phase 3 Showroom — ajouter aujourdhui).
 * Collection: `tenders` { ownerId, title, description, category, city,
 *   budgetMin, budgetMax, deadlineMs, status: open|closed|awarded, bidsCount }
 * Sous-collection: `tenders/{id}/bids` { proId, proName, amount, message, createdAt }
 */
import {
  addDoc, collection, deleteDoc, doc, getDocs, orderBy, query, serverTimestamp,
  updateDoc, where, increment, type DocumentData,
} from "firebase/firestore";
import { getDb, isFirebaseConfigured } from "@/integrations/firebase/client";

export type TenderStatus = "open" | "closed" | "awarded";

export interface Tender {
  id: string; ownerId: string; title: string; description?: string;
  category?: string; city?: string; budgetMin?: number; budgetMax?: number;
  deadlineMs?: number; status?: TenderStatus; bidsCount?: number;
}
export interface Bid {
  id: string; proId: string; proName?: string; amount: number; message?: string; createdAtMs?: number;
}

export async function listTenders(filter?: { city?: string; category?: string; status?: TenderStatus }): Promise<Tender[]> {
  if (!isFirebaseConfigured) return [];
  try {
    const snap = await getDocs(query(collection(getDb(), "tenders"), orderBy("createdAt", "desc")));
    return snap.docs
      .map((d) => ({ id: d.id, ...(d.data() as Omit<Tender, "id">) }))
      .filter((t) => !filter?.city || t.city === filter.city)
      .filter((t) => !filter?.category || t.category === filter.category)
      .filter((t) => !filter?.status || (t.status ?? "open") === filter.status);
  } catch { return []; }
}

export async function createTender(t: Omit<Tender, "id" | "bidsCount" | "status">): Promise<string> {
  const ref = await addDoc(collection(getDb(), "tenders"), {
    ...t, status: "open" as TenderStatus, bidsCount: 0, createdAt: serverTimestamp(),
  });
  return ref.id;
}
export async function closeTender(id: string): Promise<void> {
  await updateDoc(doc(getDb(), "tenders", id), { status: "closed" });
}
export async function awardTender(id: string, proId: string): Promise<void> {
  await updateDoc(doc(getDb(), "tenders", id), { status: "awarded", awardedTo: proId });
}
export async function removeTender(id: string): Promise<void> {
  await deleteDoc(doc(getDb(), "tenders", id));
}

export async function placeBid(tenderId: string, b: Omit<Bid, "id" | "createdAtMs">): Promise<string> {
  const ref = await addDoc(collection(getDb(), "tenders", tenderId, "bids"), { ...b, createdAt: serverTimestamp() });
  await updateDoc(doc(getDb(), "tenders", tenderId), { bidsCount: increment(1) });
  return ref.id;
}
export async function listBids(tenderId: string): Promise<Bid[]> {
  if (!isFirebaseConfigured) return [];
  try {
    const snap = await getDocs(collection(getDb(), "tenders", tenderId, "bids"));
    return snap.docs.map((d) => {
      const data = d.data() as DocumentData;
      const ts = data.createdAt;
      const createdAtMs = ts && typeof ts === "object" && "toMillis" in ts ? (ts as { toMillis: () => number }).toMillis() : undefined;
      return { id: d.id, ...(data as Omit<Bid, "id">), createdAtMs };
    });
  } catch { return []; }
}

/** Recrutement : entreprises postent une offre d'emploi (réutilise tenders avec category=hire). */
export async function listHireOffers(): Promise<Tender[]> {
  return listTenders({ category: "hire", status: "open" });
}