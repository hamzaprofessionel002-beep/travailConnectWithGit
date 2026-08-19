/**
 * Catalogue produits (Phase 1 Showroom — ajouter aujourdhui).
 * Collection Firestore: `products`
 * Doc shape: { companyId, title, price, currency, photos[], description,
 *              category, available, promo?: number, createdAt }
 */
import {
  addDoc, collection, deleteDoc, doc, getDocs, orderBy, query,
  serverTimestamp, updateDoc, where, type DocumentData,
} from "firebase/firestore";
import { getDb, isFirebaseConfigured } from "@/integrations/firebase/client";

export interface Product {
  id: string;
  companyId: string;
  title: string;
  description?: string;
  price: number;
  currency?: string;
  photos?: string[];
  category?: string;
  available?: boolean;
  promo?: number;
  createdAtMs?: number;
}

function toMs(v: unknown): number | undefined {
  if (v && typeof v === "object" && "toMillis" in (v as object)) {
    try { return (v as { toMillis: () => number }).toMillis(); } catch { return undefined; }
  }
  return undefined;
}

export async function listProductsByCompany(companyId: string): Promise<Product[]> {
  if (!isFirebaseConfigured) return [];
  try {
    const snap = await getDocs(
      query(collection(getDb(), "products"), where("companyId", "==", companyId)),
    );
    return snap.docs.map((d) => {
      const data = d.data() as DocumentData;
      return { id: d.id, ...(data as Omit<Product, "id">), createdAtMs: toMs(data.createdAt) };
    });
  } catch (e) { console.warn("listProductsByCompany", e); return []; }
}

export async function listAllProducts(): Promise<Product[]> {
  if (!isFirebaseConfigured) return [];
  try {
    const snap = await getDocs(query(collection(getDb(), "products"), orderBy("createdAt", "desc")));
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Product, "id">) }));
  } catch (e) { console.warn("listAllProducts", e); return []; }
}

export async function createProduct(p: Omit<Product, "id" | "createdAtMs">): Promise<string> {
  const ref = await addDoc(collection(getDb(), "products"), {
    ...p, available: p.available ?? true, createdAt: serverTimestamp(),
  });
  return ref.id;
}

export async function updateProduct(id: string, patch: Partial<Product>): Promise<void> {
  await updateDoc(doc(getDb(), "products", id), patch);
}

export async function removeProduct(id: string): Promise<void> {
  await deleteDoc(doc(getDb(), "products", id));
}

/** Incrémente un compteur simple sur companies/{id} (vues, contacts…). */
export async function bumpCompanyMetric(companyId: string, field: "views" | "contacts" | "quoteRequests" | "samples"): Promise<void> {
  if (!isFirebaseConfigured) return;
  try {
    const { increment, setDoc } = await import("firebase/firestore");
    await setDoc(doc(getDb(), "companies", companyId), { [field]: increment(1) }, { merge: true });
  } catch { /* silencieux */ }
}