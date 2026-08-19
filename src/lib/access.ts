/**
 * access.ts — Single source of truth for the Travail Connect FREEMIUM model.
 *
 * Free for everyone:
 *  - Search / Browse / Voir tous les profils, photos, avis
 *  - Envoyer une demande / recevoir des devis / chat / appel
 *  - Favoris, notifications, recherche vocale, géoloc, historique
 *  - Pour les pros : profil complet, photos, recevoir & répondre aux demandes, chat, publications
 *
 * Premium (Artisan / Société) :
 *  - Visibilité : boost, top placement, badge vérifié premium, page accueil, IA
 *  - Acquisition : réponses illimitées, alertes instantanées, accès prioritaire aux coords clients,
 *                  multi-devis sur une même demande, stats avancées
 *  - Marketing : vidéo de présentation, portfolio illimité, promotions, pub interne
 *  - Société : recrutement avancé, base artisans, CRM, multi-utilisateurs, rapports
 *
 * Le paiement utilise les TC Coins ou TND (DT) déjà configurés (cf. subscriptions.ts).
 */
import { useAuth } from "@/integrations/firebase/auth-context";
import { useModules } from "@/hooks/useModules";

export type PremiumFeature =
  // Visibilité
  | "boost_results"
  | "top_placement"
  | "verified_badge_premium"
  | "homepage_feature"
  | "ai_suggestion"
  // Acquisition
  | "unlimited_quote_responses"
  | "early_client_contact"
  | "instant_alerts"
  | "multi_quotes_same_request"
  | "advanced_stats"
  // Marketing
  | "intro_video"
  | "unlimited_portfolio"
  | "promotions"
  | "internal_ads"
  // Entreprise
  | "unlimited_job_posts"
  | "artisan_database"
  | "advanced_filters_db"
  | "multi_users"
  | "dashboard_full"
  | "reports"
  | "crm";

export const FREE_FEATURES = {
  // Client
  search: true,
  view_profiles: true,
  view_photos: true,
  view_reviews: true,
  send_request: true,
  receive_quotes: true,
  chat: true,
  phone_call: true,
  notifications: true,
  favorites: true,
  voice_search: true,
  geolocation: true,
  history: true,
  // Artisan
  create_profile: true,
  add_media: true,
  add_skills: true,
  receive_requests: true,
  reply_to_request: true,        // 1 réponse / demande, illimité en premium
  reply_to_request_limit: 5,     // soft cap pour la version gratuite (par jour)
  basic_publications: true,
  // Entreprise
  create_company: true,
  add_services: true,
  basic_team: true,              // jusqu'à 3 membres en gratuit
  basic_team_limit: 3,
} as const;

/** Lit le statut premium depuis le profil utilisateur. */
export function isPremiumProfile(profile: { plan?: string; planExpiresAt?: number } | null | undefined): boolean {
  if (!profile?.plan) return false;
  if (profile.plan === "free" || profile.plan === "none") return false;
  if (profile.planExpiresAt && profile.planExpiresAt < Date.now()) return false;
  return ["starter", "pro", "business"].includes(profile.plan);
}

/** Liste exhaustive des features payantes par plan. */
export const PLAN_FEATURES: Record<"free" | "starter" | "pro" | "business", PremiumFeature[]> = {
  free: [],
  starter: [
    "verified_badge_premium",
    "instant_alerts",
    "advanced_stats",
    "unlimited_portfolio",
  ],
  pro: [
    "boost_results",
    "top_placement",
    "verified_badge_premium",
    "homepage_feature",
    "ai_suggestion",
    "unlimited_quote_responses",
    "early_client_contact",
    "instant_alerts",
    "multi_quotes_same_request",
    "advanced_stats",
    "intro_video",
    "unlimited_portfolio",
    "promotions",
  ],
  business: [
    "boost_results",
    "top_placement",
    "verified_badge_premium",
    "homepage_feature",
    "ai_suggestion",
    "unlimited_quote_responses",
    "early_client_contact",
    "instant_alerts",
    "multi_quotes_same_request",
    "advanced_stats",
    "intro_video",
    "unlimited_portfolio",
    "promotions",
    "internal_ads",
    "unlimited_job_posts",
    "artisan_database",
    "advanced_filters_db",
    "multi_users",
    "dashboard_full",
    "reports",
    "crm",
  ],
};

export function planHasFeature(plan: string | undefined, feature: PremiumFeature): boolean {
  const key = (plan ?? "free") as keyof typeof PLAN_FEATURES;
  return (PLAN_FEATURES[key] ?? []).includes(feature);
}

/** Hook React pratique pour les composants. */
export function useAccess() {
  const { profile } = useAuth();
  const { isPro } = useModules();
  const p = profile as unknown as { plan?: string; planExpiresAt?: number } | null;
  const isPremium = isPremiumProfile(p);
  const plan = (p?.plan ?? "free") as "free" | "starter" | "pro" | "business";

  return {
    isPremium,
    isPro,
    plan,
    has: (feature: PremiumFeature) => planHasFeature(plan, feature),
  };
}
