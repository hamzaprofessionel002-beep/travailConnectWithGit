/**
 * useModules — single source of truth pour les "casquettes" actives
 * d'un utilisateur (Pro Artisan / Pro Société).
 *
 * Rétrocompatibilité : si le profil n'a pas encore le champ `modules`
 * (anciens comptes), on dérive depuis `role`.
 */
import { useAuth } from "@/integrations/firebase/auth-context";

export interface ActiveModules {
  proArtisan: boolean;
  proCompany: boolean;
  isPro: boolean;
}

export function useModules(): ActiveModules {
  const { profile } = useAuth();
  const proArtisan = profile?.modules?.proArtisan ?? profile?.role === "worker";
  const proCompany = profile?.modules?.proCompany ?? profile?.role === "company";
  return {
    proArtisan: !!proArtisan,
    proCompany: !!proCompany,
    isPro: !!(proArtisan || proCompany),
  };
}
