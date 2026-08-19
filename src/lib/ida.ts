/**
 * IDA — Indice de Développement Artisan (0-100).
 * Pondérations : Profil 20 · Avis 20 · Réactivité 20 · Activité 15
 *               · Portfolio 10 · Ancienneté 10 · Vérification 5
 */
import type { AuthProfile } from "@/integrations/firebase/auth-context";

export interface IdaInput {
  profile?: Partial<AuthProfile> | null;
  reviewsCount?: number;
  averageRating?: number;
  responseRate?: number; // 0-1
  weeklyActivity?: number; // 0-1
  verified?: boolean;
  createdAtMs?: number;
}

export interface IdaBreakdown {
  score: number;
  parts: {
    profile: number;
    reviews: number;
    reactivity: number;
    activity: number;
    portfolio: number;
    seniority: number;
    verification: number;
  };
}

function profileCompletion(p?: Partial<AuthProfile> | null): number {
  if (!p) return 0;
  const checks = [
    !!p.displayName,
    !!p.avatar,
    !!p.bio && (p.bio?.length ?? 0) > 20,
    !!p.city,
    !!p.phone,
    !!p.category,
    !!p.profession || !!p.companyName,
    (p.skills?.length ?? 0) > 0,
    (p.portfolio?.length ?? 0) > 0,
    (p.experience ?? 0) > 0 || (p.yearsExperience ?? 0) > 0,
  ];
  return checks.filter(Boolean).length / checks.length;
}

export function computeIda(input: IdaInput): IdaBreakdown {
  const pc = profileCompletion(input.profile);
  const rev = Math.min(1, ((input.reviewsCount ?? 0) / 20) * 0.5 + ((input.averageRating ?? 0) / 5) * 0.5);
  const react = Math.max(0, Math.min(1, input.responseRate ?? 0.4));
  const act = Math.max(0, Math.min(1, input.weeklyActivity ?? 0.3));
  const ports = Math.min(1, (input.profile?.portfolio?.length ?? 0) / 8);
  const ageMonths = input.createdAtMs ? (Date.now() - input.createdAtMs) / (1000 * 60 * 60 * 24 * 30) : 0;
  const seniority = Math.min(1, ageMonths / 12);
  const verif = input.verified ? 1 : 0;

  const parts = {
    profile: Math.round(pc * 20),
    reviews: Math.round(rev * 20),
    reactivity: Math.round(react * 20),
    activity: Math.round(act * 15),
    portfolio: Math.round(ports * 10),
    seniority: Math.round(seniority * 10),
    verification: Math.round(verif * 5),
  };
  const score = Object.values(parts).reduce((a, b) => a + b, 0);
  return { score: Math.max(0, Math.min(100, score)), parts };
}

export type ArtisanLevel = "Bronze" | "Argent" | "Or" | "Diamant" | "Légende";

export function levelForIda(score: number): { name: ArtisanLevel; emoji: string; next?: { name: ArtisanLevel; needed: number } } {
  if (score >= 90) return { name: "Légende", emoji: "👑" };
  if (score >= 75) return { name: "Diamant", emoji: "💎", next: { name: "Légende", needed: 90 } };
  if (score >= 55) return { name: "Or", emoji: "🏆", next: { name: "Diamant", needed: 75 } };
  if (score >= 30) return { name: "Argent", emoji: "⭐", next: { name: "Or", needed: 55 } };
  return { name: "Bronze", emoji: "🛡", next: { name: "Argent", needed: 30 } };
}

export type VisibilityRank = "Faible" | "Moyenne" | "Bonne" | "Forte" | "Excellente";

export function visibilityFromIda(score: number): {
  city: VisibilityRank;
  governorate: VisibilityRank;
  country: VisibilityRank;
  international: VisibilityRank;
} {
  const ranks: VisibilityRank[] = ["Faible", "Moyenne", "Bonne", "Forte", "Excellente"];
  const pick = (offset: number) => ranks[Math.max(0, Math.min(4, Math.floor((score - offset) / 18)))];
  return {
    city: pick(-20),
    governorate: pick(0),
    country: pick(15),
    international: pick(35),
  };
}
