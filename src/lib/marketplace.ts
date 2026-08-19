/**
 * Marketplace COD (Cash On Delivery) — Phase 3 Showroom (ajouter aujourdhui).
 * Collection: `orders` { buyerId, sellerId, productId, qty, totalAmount,
 *   currency, status: pending|confirmed|shipped|delivered|cancelled,
 *   paymentMethod: "cod", deliveryAddress, phone, createdAt }
 */
import {
  addDoc, collection, doc, getDocs, orderBy, query, serverTimestamp, updateDoc, where,
} from "firebase/firestore";
import { getDb, isFirebaseConfigured } from "@/integrations/firebase/client";

export type OrderStatus = "pending" | "confirmed" | "shipped" | "delivered" | "cancelled";

export interface Order {
  id: string; buyerId: string; sellerId: string; productId: string;
  productTitle?: string; qty: number; totalAmount: number; currency?: string;
  status?: OrderStatus; paymentMethod?: "cod"; deliveryAddress: string; phone: string;
}

export async function createOrder(o: Omit<Order, "id" | "status" | "paymentMethod">): Promise<string> {
  const ref = await addDoc(collection(getDb(), "orders"), {
    ...o, status: "pending" as OrderStatus, paymentMethod: "cod" as const, createdAt: serverTimestamp(),
  });
  return ref.id;
}

export async function listOrdersForBuyer(buyerId: string): Promise<Order[]> {
  if (!isFirebaseConfigured) return [];
  try {
    const snap = await getDocs(query(collection(getDb(), "orders"), where("buyerId", "==", buyerId)));
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Order, "id">) }));
  } catch { return []; }
}
export async function listOrdersForSeller(sellerId: string): Promise<Order[]> {
  if (!isFirebaseConfigured) return [];
  try {
    const snap = await getDocs(query(collection(getDb(), "orders"), where("sellerId", "==", sellerId)));
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Order, "id">) }));
  } catch { return []; }
}
export async function listAllOrders(): Promise<Order[]> {
  if (!isFirebaseConfigured) return [];
  try {
    const snap = await getDocs(query(collection(getDb(), "orders"), orderBy("createdAt", "desc")));
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Order, "id">) }));
  } catch { return []; }
}
export async function updateOrderStatus(id: string, status: OrderStatus): Promise<void> {
  await updateDoc(doc(getDb(), "orders", id), { status });
}