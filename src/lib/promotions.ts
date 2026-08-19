/**
 * Promotions & codes promo + Pubs sponsorisées (Phase 2 Showroom — ajouter aujourdhui).
 * Collections Firestore:
 *  - promo_codes: { code, type: "percent"|"flat", value, validUntilMs?, maxUses?, uses, createdBy }
 *  - sponsored_ads: { ownerId, kind:"worker"|"company", target, city?, category?, weight, validUntilMs }
 */
import {
  addDoc, collection, deleteDoc, doc, getDocs, increment, query, serverTimestamp,
  updateDoc, where, type DocumentData,
} from "firebase/firestore";
import { getDb, isFirebaseConfigured } from "@/integrations/firebase/client";

export interface PromoCode {
  id: string; code: string; type: "percent" | "flat"; value: number;
  validUntilMs?: number; maxUses?: number; uses?: number; createdBy?: string;
}
export interface SponsoredAd {
  id: string; ownerId: string; kind: "worker" | "company"; target: string;
  city?: string; category?: string; weight?: number; validUntilMs?: number;
}

export async function listPromoCodes(): Promise<PromoCode[]> {
  if (!isFirebaseConfigured) return [];
  try {
    const snap = await getDocs(collection(getDb(), "promo_codes"));
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<PromoCode, "id">) }));
  } catch { return []; }
}
export async function createPromoCode(p: Omit<PromoCode, "id" | "uses">): Promise<string> {
  const ref = await addDoc(collection(getDb(), "promo_codes"), { ...p, uses: 0, createdAt: serverTimestamp() });
  return ref.id;
}
export async function removePromoCode(id: string): Promise<void> {
  await deleteDoc(doc(getDb(), "promo_codes", id));
}
export async function applyPromoCode(code: string, amount: number): Promise<{ ok: boolean; final: number; reason?: string }> {
  if (!isFirebaseConfigured) return { ok: false, final: amount, reason: "offline" };
  const snap = await getDocs(query(collection(getDb(), "promo_codes"), where("code", "==", code.toUpperCase())));
  if (snap.empty) return { ok: false, final: amount, reason: "Code introuvable" };
  const d = snap.docs[0]; const data = d.data() as DocumentData;
  if (data.validUntilMs && Date.now() > data.validUntilMs) return { ok: false, final: amount, reason: "Code expiré" };
  if (data.maxUses && (data.uses ?? 0) >= data.maxUses) return { ok: false, final: amount, reason: "Code épuisé" };
  const final = data.type === "percent" ? Math.max(0, amount * (1 - data.value / 100)) : Math.max(0, amount - data.value);
  await updateDoc(d.ref, { uses: increment(1) });
  return { ok: true, final };
}

export async function listSponsoredAds(filter?: { city?: string; category?: string }): Promise<SponsoredAd[]> {
  if (!isFirebaseConfigured) return [];
  try {
    const snap = await getDocs(collection(getDb(), "sponsored_ads"));
    const now = Date.now();
    return snap.docs
      .map((d) => ({ id: d.id, ...(d.data() as Omit<SponsoredAd, "id">) }))
      .filter((a) => !a.validUntilMs || a.validUntilMs > now)
      .filter((a) => !filter?.city || !a.city || a.city === filter.city)
      .filter((a) => !filter?.category || !a.category || a.category === filter.category)
      .sort((a, b) => (b.weight ?? 1) - (a.weight ?? 1));
  } catch { return []; }
}
export async function createSponsoredAd(a: Omit<SponsoredAd, "id">): Promise<string> {
  const ref = await addDoc(collection(getDb(), "sponsored_ads"), { ...a, createdAt: serverTimestamp() });
  return ref.id;
}
export async function removeSponsoredAd(id: string): Promise<void> {
  await deleteDoc(doc(getDb(), "sponsored_ads", id));
}