/**
 * Phase 4 — Profile boosts (paid via TC Coins).
 * Stored on profiles/{uid}: boostUntil, topUntil, specialBadgeUntil (timestamps in ms).
 */
import { doc, setDoc } from "firebase/firestore";
import { getDb, isFirebaseConfigured } from "@/integrations/firebase/client";
import { spendCoins, COIN_PRICES, type SpendReason } from "@/lib/coins";

export type BoostKind = "boost_profile" | "top_placement" | "special_badge";

export interface BoostOption {
  kind: BoostKind;
  label: string;
  description: string;
  cost: number;
  durationMs: number;
  emoji: string;
}

const DAY = 24 * 3600 * 1000;

export const BOOST_OPTIONS: BoostOption[] = [
  {
    kind: "boost_profile",
    label: "Booster mon profil",
    description: "+30% de visibilité dans la liste pendant 24h",
    cost: COIN_PRICES.boost_profile,
    durationMs: DAY,
    emoji: "🚀",
  },
  {
    kind: "top_placement",
    label: "Top placement",
    description: "En tête des résultats pendant 24h",
    cost: COIN_PRICES.top_placement,
    durationMs: DAY,
    emoji: "⭐",
  },
  {
    kind: "special_badge",
    label: "Badge spécial",
    description: "Badge doré « Pro recommandé » pendant 7 jours",
    cost: COIN_PRICES.special_badge,
    durationMs: 7 * DAY,
    emoji: "🏆",
  },
];

const FIELD: Record<BoostKind, string> = {
  boost_profile: "boostUntil",
  top_placement: "topUntil",
  special_badge: "specialBadgeUntil",
};

export async function applyBoost(uid: string, kind: BoostKind): Promise<{ ok: boolean; until?: number; reason?: string }> {
  if (!isFirebaseConfigured) return { ok: false, reason: "offline" };
  const opt = BOOST_OPTIONS.find((b) => b.kind === kind);
  if (!opt) return { ok: false, reason: "invalid" };
  const ok = await spendCoins(uid, kind as SpendReason, opt.cost, { kind });
  if (!ok) return { ok: false, reason: "insufficient" };
  const until = Date.now() + opt.durationMs;
  await setDoc(doc(getDb(), "profiles", uid), { [FIELD[kind]]: until }, { merge: true });
  return { ok: true, until };
}

export function boostStatus(profile: Record<string, unknown> | null | undefined) {
  const now = Date.now();
  const read = (k: string) => {
    const v = profile?.[k];
    if (typeof v === "number") return v;
    return 0;
  };
  return {
    boostActive: read("boostUntil") > now,
    topActive: read("topUntil") > now,
    badgeActive: read("specialBadgeUntil") > now,
    boostUntil: read("boostUntil"),
    topUntil: read("topUntil"),
    badgeUntil: read("specialBadgeUntil"),
  };
}
