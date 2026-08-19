/**
 * Crédit fournisseur / Ardoise (Phase 3 Showroom — ajouter aujourdhui).
 * Chaque entreprise tient un registre des soldes ouverts par client artisan.
 * Collection: `credit_accounts` { sellerId, buyerId, balance, currency, limit }
 * Sous-collection: `credit_accounts/{id}/movements` { type: charge|payment, amount, note, createdAt }
 */
import {
  addDoc, collection, doc, getDoc, getDocs, increment, query, serverTimestamp, setDoc, where,
} from "firebase/firestore";
import { getDb, isFirebaseConfigured } from "@/integrations/firebase/client";

export interface CreditAccount {
  id: string; sellerId: string; buyerId: string; balance: number;
  currency?: string; limit?: number;
}
export interface CreditMovement {
  id: string; type: "charge" | "payment"; amount: number; note?: string; createdAtMs?: number;
}

function accountId(sellerId: string, buyerId: string) { return `${sellerId}__${buyerId}`; }

export async function getOrCreateAccount(sellerId: string, buyerId: string, limit = 1000): Promise<CreditAccount> {
  const id = accountId(sellerId, buyerId);
  const ref = doc(getDb(), "credit_accounts", id);
  const snap = await getDoc(ref);
  if (!snap.exists()) {
    await setDoc(ref, { sellerId, buyerId, balance: 0, currency: "DT", limit, createdAt: serverTimestamp() });
    return { id, sellerId, buyerId, balance: 0, currency: "DT", limit };
  }
  return { id, ...(snap.data() as Omit<CreditAccount, "id">) };
}

export async function addCharge(sellerId: string, buyerId: string, amount: number, note?: string): Promise<void> {
  const acc = await getOrCreateAccount(sellerId, buyerId);
  if (acc.limit && acc.balance + amount > acc.limit) throw new Error("Limite de crédit dépassée");
  await setDoc(doc(getDb(), "credit_accounts", acc.id), { balance: increment(amount) }, { merge: true });
  await addDoc(collection(getDb(), "credit_accounts", acc.id, "movements"), {
    type: "charge", amount, note, createdAt: serverTimestamp(),
  });
}
export async function recordPayment(sellerId: string, buyerId: string, amount: number, note?: string): Promise<void> {
  const acc = await getOrCreateAccount(sellerId, buyerId);
  await setDoc(doc(getDb(), "credit_accounts", acc.id), { balance: increment(-amount) }, { merge: true });
  await addDoc(collection(getDb(), "credit_accounts", acc.id, "movements"), {
    type: "payment", amount, note, createdAt: serverTimestamp(),
  });
}

export async function listAccountsForSeller(sellerId: string): Promise<CreditAccount[]> {
  if (!isFirebaseConfigured) return [];
  try {
    const snap = await getDocs(query(collection(getDb(), "credit_accounts"), where("sellerId", "==", sellerId)));
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<CreditAccount, "id">) }));
  } catch { return []; }
}
export async function listMovements(accountId: string): Promise<CreditMovement[]> {
  if (!isFirebaseConfigured) return [];
  try {
    const snap = await getDocs(collection(getDb(), "credit_accounts", accountId, "movements"));
    return snap.docs.map((d) => {
      const data = d.data() as Record<string, unknown>;
      const ts = data.createdAt as { toMillis?: () => number } | undefined;
      return {
        id: d.id,
        type: data.type as "charge" | "payment",
        amount: data.amount as number,
        note: data.note as string | undefined,
        createdAtMs: ts?.toMillis ? ts.toMillis() : undefined,
      };
    });
  } catch { return []; }
}