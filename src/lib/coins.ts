/**
 * Travail Coins (TC Coins) — virtual currency service.
 * Stored on profiles/{uid}.coins (number) + sub-collection `coin_ledger`.
 *
 * Earn rules:
 *  - signup: +5, phone verified: +3, profile completed: +5
 *  - daily streak: day1→1, day2→2, day3→3, day4→4, day5→5, day6→6, day7→10 (loops)
 *  - rewarded ad: +3 (max 5/day)
 *  - invite confirmed: +20, invite signup: +10
 *  - review left: +2, photo on request: +2
 *
 * Spend rules (client):
 *  - unlock profile: 3, view phone: 2, priority request: 5
 * Spend rules (worker):
 *  - boost profile: 10, top placement: 15, special badge: 20
 */
import {
  addDoc, collection, doc, getDoc, increment, serverTimestamp, setDoc,
} from "firebase/firestore";
import { getDb, isFirebaseConfigured } from "@/integrations/firebase/client";

export type EarnReason =
  | "signup" | "phone_verified" | "profile_completed"
  | "daily_streak" | "rewarded_ad" | "invite_signup" | "invite_confirmed"
  | "review_left" | "request_photos" | "manual";

export type SpendReason =
  | "unlock_profile" | "view_phone" | "priority_request"
  | "boost_profile" | "top_placement" | "special_badge" | "manual";

export const COIN_PRICES = {
  unlock_profile: 3,
  view_phone: 2,
  priority_request: 5,
  boost_profile: 10,
  top_placement: 15,
  special_badge: 20,
} as const;

export const EARN_AMOUNTS = {
  signup: 5,
  phone_verified: 3,
  profile_completed: 5,
  rewarded_ad: 3,
  invite_signup: 10,
  invite_confirmed: 20,
  review_left: 2,
  request_photos: 2,
} as const;

export const DAILY_LIMITS = {
  rewarded_ad: 5,
} as const;

export interface CoinSnapshot {
  balance: number;
  dailyStreak: number;       // current consecutive days
  lastDailyMs: number | null;
  todayAdsWatched: number;
  unlockedProfiles: string[];
  unlockedPhones: string[];
}

function todayKey(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

export async function getCoinSnapshot(uid: string): Promise<CoinSnapshot> {
  if (!isFirebaseConfigured) {
    return { balance: 0, dailyStreak: 0, lastDailyMs: null, todayAdsWatched: 0, unlockedProfiles: [], unlockedPhones: [] };
  }
  const snap = await getDoc(doc(getDb(), "profiles", uid));
  const data = (snap.data() ?? {}) as Record<string, unknown>;
  const adsByDay = (data.coinsAdsByDay as Record<string, number> | undefined) ?? {};
  return {
    balance: (data.coins as number) ?? 0,
    dailyStreak: (data.coinsStreak as number) ?? 0,
    lastDailyMs: ((data.coinsLastDaily as { toMillis?: () => number } | undefined)?.toMillis?.()) ?? null,
    todayAdsWatched: adsByDay[todayKey()] ?? 0,
    unlockedProfiles: (data.unlockedProfiles as string[]) ?? [],
    unlockedPhones: (data.unlockedPhones as string[]) ?? [],
  };
}

async function ledger(uid: string, type: "earn" | "spend", reason: string, amount: number, meta?: Record<string, unknown>) {
  try {
    await addDoc(collection(getDb(), "profiles", uid, "coin_ledger"), {
      type, reason, amount, meta: meta ?? null, createdAt: serverTimestamp(),
    });
  } catch { /* non-fatal */ }
}

export async function awardCoins(uid: string, reason: EarnReason, amount: number, meta?: Record<string, unknown>): Promise<void> {
  if (!isFirebaseConfigured || !uid || amount <= 0) return;
  await setDoc(doc(getDb(), "profiles", uid), { coins: increment(amount) }, { merge: true });
  await ledger(uid, "earn", reason, amount, meta);
}

export async function spendCoins(uid: string, reason: SpendReason, amount: number, meta?: Record<string, unknown>): Promise<boolean> {
  if (!isFirebaseConfigured) return false;
  const snap = await getCoinSnapshot(uid);
  if (snap.balance < amount) return false;
  await setDoc(doc(getDb(), "profiles", uid), { coins: increment(-amount) }, { merge: true });
  await ledger(uid, "spend", reason, amount, meta);
  return true;
}

/** Daily reward — returns amount awarded (0 if already claimed today). */
export async function claimDailyReward(uid: string): Promise<{ awarded: number; streak: number }> {
  if (!isFirebaseConfigured) return { awarded: 0, streak: 0 };
  const snap = await getCoinSnapshot(uid);
  const now = Date.now();
  const last = snap.lastDailyMs ?? 0;
  const day = 24 * 3600 * 1000;
  const sinceLast = now - last;
  if (sinceLast < day - 60_000) return { awarded: 0, streak: snap.dailyStreak };
  const nextStreak = sinceLast < 2 * day ? Math.min(snap.dailyStreak + 1, 7) : 1;
  const amount = nextStreak === 7 ? 10 : nextStreak;
  await setDoc(doc(getDb(), "profiles", uid), {
    coins: increment(amount),
    coinsStreak: nextStreak,
    coinsLastDaily: serverTimestamp(),
  }, { merge: true });
  await ledger(uid, "earn", "daily_streak", amount, { streak: nextStreak });
  return { awarded: amount, streak: nextStreak };
}

/** Rewarded ad — respects daily cap. Returns false if cap reached. */
export async function claimRewardedAd(uid: string): Promise<{ ok: boolean; remaining: number; awarded: number }> {
  if (!isFirebaseConfigured) return { ok: false, remaining: 0, awarded: 0 };
  const snap = await getCoinSnapshot(uid);
  if (snap.todayAdsWatched >= DAILY_LIMITS.rewarded_ad) {
    return { ok: false, remaining: 0, awarded: 0 };
  }
  const key = todayKey();
  await setDoc(doc(getDb(), "profiles", uid), {
    coins: increment(EARN_AMOUNTS.rewarded_ad),
    [`coinsAdsByDay.${key}`]: increment(1),
  }, { merge: true });
  await ledger(uid, "earn", "rewarded_ad", EARN_AMOUNTS.rewarded_ad, { day: key });
  return { ok: true, remaining: DAILY_LIMITS.rewarded_ad - snap.todayAdsWatched - 1, awarded: EARN_AMOUNTS.rewarded_ad };
}

/** Unlock a worker/company profile permanently for this user. */
export async function unlockProfile(uid: string, targetId: string): Promise<{ ok: boolean; reason?: string }> {
  if (!isFirebaseConfigured) return { ok: false, reason: "offline" };
  const snap = await getCoinSnapshot(uid);
  if (snap.unlockedProfiles.includes(targetId)) return { ok: true };
  if (snap.balance < COIN_PRICES.unlock_profile) return { ok: false, reason: "insufficient" };
  const ok = await spendCoins(uid, "unlock_profile", COIN_PRICES.unlock_profile, { targetId });
  if (!ok) return { ok: false, reason: "insufficient" };
  await setDoc(doc(getDb(), "profiles", uid), {
    unlockedProfiles: [...snap.unlockedProfiles, targetId],
  }, { merge: true });
  return { ok: true };
}

export async function unlockPhone(uid: string, targetId: string): Promise<{ ok: boolean; reason?: string }> {
  if (!isFirebaseConfigured) return { ok: false, reason: "offline" };
  const snap = await getCoinSnapshot(uid);
  if (snap.unlockedPhones.includes(targetId)) return { ok: true };
  if (snap.balance < COIN_PRICES.view_phone) return { ok: false, reason: "insufficient" };
  const ok = await spendCoins(uid, "view_phone", COIN_PRICES.view_phone, { targetId });
  if (!ok) return { ok: false, reason: "insufficient" };
  await setDoc(doc(getDb(), "profiles", uid), {
    unlockedPhones: [...snap.unlockedPhones, targetId],
  }, { merge: true });
  return { ok: true };
}
