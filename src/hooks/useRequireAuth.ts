/**
 * Garde-fou doux : exécute l'action si l'utilisateur est connecté,
 * sinon affiche une notification "Connexion requise" avec un CTA
 * pour ouvrir l'écran de connexion. Aucun blocage brutal — l'invité
 * peut continuer à explorer le reste de l'application.
 */
import { useCallback } from "react";
import { useNavigate } from "@tanstack/react-router";
import { toast } from "sonner";
import { useAuth } from "@/integrations/firebase/auth-context";

export function useRequireAuth() {
  const { user } = useAuth();
  const navigate = useNavigate();

  return useCallback(
    (action: () => void, opts?: { message?: string; hint?: string }) => {
      if (user) {
        action();
        return;
      }
      toast(opts?.message ?? "Connexion requise", {
        description:
          opts?.hint ??
          "Connectez-vous pour profiter pleinement de Travail Connect.",
        action: {
          label: "Se connecter",
          onClick: () => navigate({ to: "/login", search: { mode: "signin" } as never }),
        },
        duration: 4500,
      });
    },
    [user, navigate],
  );
}
