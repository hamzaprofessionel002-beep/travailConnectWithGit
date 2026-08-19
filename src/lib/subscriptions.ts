/**
 * Subscription service — manages premium plans (Starter / Pro / Business)
 * Stored on `subscriptions/{uid}` with status + expiration.
 * Records payments in `payments` collection (audit trail).
 */
import {
  addDoc, collection, doc, getDoc, serverTimestamp, setDoc,
} from "firebase/firestore";
import { getDb, isFirebaseConfigured } from "@/integrations/firebase/client";

export type PlanId = "starter" | "pro" | "business";
export type SubStatus = "active" | "expired" | "cancelled" | "none";
export type PaymentMethod = "d17" | "flouci" | "konnect" | "card_tn" | "card_intl" | "google_pay" | "apple_pay";

export interface Plan {
  id: PlanId;
  name: string;
  priceTND: number;
  period: "mois";
  popular?: boolean;
  tagline: string;
  features: string[];
  color: string; // gradient classes
  coinsIncluded: number;
}

export const PLANS: Plan[] = [
  {
    id: "starter",
    name: "Artisan Essentiel",
    priceTND: 10,
    period: "mois",
    tagline: "Pour les artisans qui veulent être vus",
    color: "from-sky-500 to-blue-600",
    coinsIncluded: 50,
    features: [
      "Badge ⭐ Vérifié",
      "Alertes instantanées des nouvelles demandes",
      "Portfolio illimité (photos)",
      "Statistiques de base",
      "50 TC Coins inclus / mois",
    ],
  },
  {
    id: "pro",
    name: "Artisan Pro",
    priceTND: 20,
    period: "mois",
    popular: true,
    tagline: "Plus de visibilité, plus de clients",
    color: "from-indigo-500 via-purple-500 to-fuchsia-500",
    coinsIncluded: 150,
    features: [
      "🔥 Mise en avant en tête des résultats",
      "🔥 Apparition sur la page d'accueil",
      "🔥 Suggéré par l'assistant IA",
      "Badge 💎 Pro vérifié",
      "Réponses ILLIMITÉES aux demandes",
      "Accès prioritaire aux coordonnées clients",
      "Multi-devis sur une même demande",
      "Vidéo de présentation",
      "Promotions & offres spéciales",
      "Statistiques avancées",
      "150 TC Coins inclus / mois",
    ],
  },
  {
    id: "business",
    name: "Société Business",
    priceTND: 49,
    period: "mois",
    tagline: "Entreprises : recrutez et gérez vos équipes",
    color: "from-amber-500 via-orange-500 to-rose-500",
    coinsIncluded: 500,
    features: [
      "Tout du plan Pro",
      "🔥 Publication ILLIMITÉE d'offres d'emploi",
      "🔥 Base de données artisans + filtres avancés",
      "🔥 CRM intégré (suivi clients)",
      "🔥 Tableau de bord complet & rapports",
      "Multi-utilisateurs (5 sièges)",
      "Publicité interne dans l'app",
      "Badge 👑 Business",
      "Support dédié 24/7",
      "500 TC Coins inclus / mois",
    ],
  },
];


export function getPlan(id: PlanId): Plan {
  return PLANS.find((p) => p.id === id)!;
}

export interface Subscription {
  uid: string;
  planId: PlanId;
  status: SubStatus;
  startedAt: number;
  expiresAt: number;
  paymentMethod: PaymentMethod;
  lastPaymentRef?: string;
}

export async function getSubscription(uid: string): Promise<Subscription | null> {
  if (!isFirebaseConfigured) return null;
  const snap = await getDoc(doc(getDb(), "subscriptions", uid));
  if (!snap.exists()) return null;
  return snap.data() as Subscription;
}

export function isActive(sub: Subscription | null): boolean {
  if (!sub) return false;
  return sub.status === "active" && sub.expiresAt > Date.now();
}

export interface PaymentRecord {
  uid: string;
  planId: PlanId;
  method: PaymentMethod;
  amountTND: number;
  ref: string;
  details: Record<string, string>;
  createdAt: number;
  status: "pending" | "succeeded" | "failed";
}

/**
 * Demo "checkout" — records the payment, activates the subscription for 30 days.
 * In production this would be a server function calling the real gateway.
 */
export async function processPayment(input: {
  uid: string;
  planId: PlanId;
  method: PaymentMethod;
  details: Record<string, string>;
}): Promise<{ ref: string }> {
  if (!isFirebaseConfigured) throw new Error("Firebase non configuré.");
  const db = getDb();
  const plan = getPlan(input.planId);
  const ref = `TC-${Date.now().toString(36).toUpperCase()}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`;

  // Record payment (audit trail)
  await addDoc(collection(db, "payments"), {
    uid: input.uid,
    planId: input.planId,
    method: input.method,
    amountTND: plan.priceTND,
    ref,
    details: input.details,
    status: "succeeded",
    createdAt: serverTimestamp(),
  });

  // Activate subscription
  const now = Date.now();
  const sub: Subscription = {
    uid: input.uid,
    planId: input.planId,
    status: "active",
    startedAt: now,
    expiresAt: now + 30 * 24 * 60 * 60 * 1000,
    paymentMethod: input.method,
    lastPaymentRef: ref,
  };
  await setDoc(doc(db, "subscriptions", input.uid), sub, { merge: true });

  // Credit included coins
  await setDoc(
    doc(db, "profiles", input.uid),
    { plan: input.planId, planExpiresAt: sub.expiresAt, updatedAt: serverTimestamp() },
    { merge: true },
  );

  return { ref };
}

/** Luhn check for card numbers. */
export function luhnCheck(num: string): boolean {
  const digits = num.replace(/\D/g, "");
  if (digits.length < 12 || digits.length > 19) return false;
  let sum = 0;
  let alt = false;
  for (let i = digits.length - 1; i >= 0; i--) {
    let n = parseInt(digits[i], 10);
    if (alt) { n *= 2; if (n > 9) n -= 9; }
    sum += n;
    alt = !alt;
  }
  return sum % 10 === 0;
}
