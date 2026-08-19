/**
 * Phase 4 — Trust levels & loyalty points.
 * Tiers: bronze (0+), silver (200+), gold (500+), diamond (1500+).
 * Trust score combines: points + reviewsCount * 5 + verifiedBonus (50) + completedJobs * 3.
 */
import { doc, getDoc, increment, serverTimestamp, setDoc } from "firebase/firestore";
import { getDb } from "@/integrations/firebase/client";

export type LoyaltyTier = "bronze" | "silver" | "gold" | "diamond";

export const TIER_THRESHOLDS: Record<LoyaltyTier, number> = {
  bronze: 0,
  silver: 200,
  gold: 500,
  diamond: 1500,
};

export const TIER_PERKS: Record<LoyaltyTier, string[]> = {
  bronze: ["Profil visible", "Demandes standard"],
  silver: ["+10% visibilité", "Badge Argent", "1 boost gratuit / mois"],
  gold: ["+25% visibilité", "Badge Or", "2 boosts gratuits / mois", "Support prioritaire"],
  diamond: ["+50% visibilité", "Badge Diamant", "Boosts illimités", "Top placement", "Support VIP 24/7"],
};

export function tierForPoints(points: number): LoyaltyTier {
  if (points >= TIER_THRESHOLDS.diamond) return "diamond";
  if (points >= TIER_THRESHOLDS.gold) return "gold";
  if (points >= TIER_THRESHOLDS.silver) return "silver";
  return "bronze";
}

export function nextTier(tier: LoyaltyTier): { next: LoyaltyTier | null; needed: number } {
  if (tier === "bronze") return { next: "silver", needed: TIER_THRESHOLDS.silver };
  if (tier === "silver") return { next: "gold", needed: TIER_THRESHOLDS.gold };
  if (tier === "gold") return { next: "diamond", needed: TIER_THRESHOLDS.diamond };
  return { next: null, needed: 0 };
}

export const POINT_RULES = {
  REQUEST_SENT: 5,
  QUOTE_ACCEPTED: 20,
  REVIEW_LEFT: 15,
  REVIEW_RECEIVED_5: 25,
  REFERRAL_SIGNUP: 50,
  PROFILE_COMPLETE: 30,
  JOB_COMPLETED: 40,
} as const;

export async function awardPoints(
  uid: string,
  reason: keyof typeof POINT_RULES,
  customAmount?: number,
): Promise<void> {
  const amount = customAmount ?? POINT_RULES[reason];
  await setDoc(
    doc(getDb(), "profiles", uid),
    { loyalty: { points: increment(amount), lastUpdate: serverTimestamp() } },
    { merge: true },
  );
}

export async function getLoyalty(uid: string): Promise<{ points: number; tier: LoyaltyTier }> {
  const snap = await getDoc(doc(getDb(), "profiles", uid));
  const points = (snap.data()?.loyalty?.points as number) ?? 0;
  return { points, tier: tierForPoints(points) };
}

/** Composite trust score 0–100 used for ranking. */
export function computeTrustScore(input: {
  points?: number;
  reviewsCount?: number;
  averageRating?: number;
  verified?: boolean;
  completedJobs?: number;
}): number {
  const points = input.points ?? 0;
  const reviews = input.reviewsCount ?? 0;
  const rating = input.averageRating ?? 0;
  const jobs = input.completedJobs ?? 0;
  const raw =
    Math.min(points / 20, 40) +
    Math.min(reviews * 2, 20) +
    rating * 4 +
    (input.verified ? 15 : 0) +
    Math.min(jobs * 1.5, 15);
  return Math.max(0, Math.min(100, Math.round(raw)));
}
