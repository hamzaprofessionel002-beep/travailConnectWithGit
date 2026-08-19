/**
 * Phase 2 — Disponibilité hybride.
 * Helpers pour gérer le statut d'un artisan, l'auto-expiration 24h,
 * le mode vacances et le score de fiabilité.
 *
 * Le statut est stocké sur workers/{id}.availability :
 *   { status, expiresAt, lastConfirmedAt, vacationUntil, weekly?, history? }
 */
import { doc, getDoc, serverTimestamp, setDoc, Timestamp } from "firebase/firestore";
import { getDb } from "@/integrations/firebase/client";

export type AvailabilityStatus =
  | "available"   // Disponible aujourd'hui (expire après 24h)
  | "busy"        // Occupé (expire après 24h)
  | "to_confirm"  // À confirmer (par défaut)
  | "vacation"   // Mode vacances
  | "inactive";  // 48h sans confirmation → masqué

export interface WeeklySlot { am: boolean; pm: boolean }
export type WeeklyPlanning = Record<
  "mon" | "tue" | "wed" | "thu" | "fri" | "sat" | "sun",
  WeeklySlot
>;

export interface AvailabilityDoc {
  status: AvailabilityStatus;
  expiresAt?: Timestamp | null;
  lastConfirmedAt?: Timestamp | null;
  vacationUntil?: Timestamp | null;
  weekly?: WeeklyPlanning;
  /** Historique court : { date: 'YYYY-MM-DD', confirmed: boolean }[] */
  history?: { date: string; confirmed: boolean }[];
}

export const STATUS_LABEL: Record<AvailabilityStatus, string> = {
  available: "Disponible",
  busy: "Occupé",
  to_confirm: "À confirmer",
  vacation: "En vacances",
  inactive: "Inactif",
};

export const STATUS_COLOR: Record<AvailabilityStatus, string> = {
  available: "bg-emerald-500 text-white",
  busy: "bg-amber-500 text-white",
  to_confirm: "bg-muted text-foreground",
  vacation: "bg-sky-500 text-white",
  inactive: "bg-destructive/80 text-destructive-foreground",
};

/** Met à jour le statut + expiration 24h automatique. */
export async function setQuickStatus(
  workerId: string,
  status: Exclude<AvailabilityStatus, "inactive">,
) {
  const expiresAt =
    status === "available" || status === "busy"
      ? Timestamp.fromMillis(Date.now() + 24 * 60 * 60 * 1000)
      : null;
  await setDoc(
    doc(getDb(), "workers", workerId),
    {
      availability: {
        status,
        expiresAt,
        lastConfirmedAt: serverTimestamp(),
      },
    },
    { merge: true },
  );
}

export async function setVacation(workerId: string, until: Date | null) {
  await setDoc(
    doc(getDb(), "workers", workerId),
    {
      availability: {
        status: until ? "vacation" : "to_confirm",
        vacationUntil: until ? Timestamp.fromDate(until) : null,
      },
    },
    { merge: true },
  );
}

export async function setWeeklyPlanning(workerId: string, weekly: WeeklyPlanning) {
  await setDoc(
    doc(getDb(), "workers", workerId),
    { availability: { weekly } },
    { merge: true },
  );
}

export async function getAvailability(workerId: string): Promise<AvailabilityDoc | null> {
  const snap = await getDoc(doc(getDb(), "workers", workerId));
  if (!snap.exists()) return null;
  return (snap.data().availability ?? null) as AvailabilityDoc | null;
}

/**
 * Score de fiabilité 0–100 : % de confirmations sur les 30 derniers jours
 * + bonus si lastConfirmedAt < 24h, malus si "inactive".
 */
export function reliabilityScore(a: AvailabilityDoc | null | undefined): number {
  if (!a) return 50;
  const history = a.history ?? [];
  if (history.length === 0) return 50;
  const recent = history.slice(-30);
  const ratio = recent.filter((d) => d.confirmed).length / recent.length;
  let score = Math.round(ratio * 100);
  if (a.status === "inactive") score -= 30;
  if (a.lastConfirmedAt && Date.now() - a.lastConfirmedAt.toMillis() < 24 * 3600_000) {
    score += 5;
  }
  return Math.max(0, Math.min(100, score));
}

export function isAvailableNow(a: AvailabilityDoc | null | undefined): boolean {
  if (!a) return false;
  if (a.status !== "available") return false;
  if (a.expiresAt && a.expiresAt.toMillis() < Date.now()) return false;
  return true;
}