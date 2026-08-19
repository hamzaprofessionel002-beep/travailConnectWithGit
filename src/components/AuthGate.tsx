/**
 * Force la sélection de rôle + authentification dès le premier lancement.
 * Les routes publiques (onboarding, login, language) restent accessibles.
 * Une fois connecté avec "Rester connecté" (persistance Firebase locale),
 * l'utilisateur n'est plus redirigé.
 */
import { useEffect } from "react";
import { useLocation, useNavigate } from "@tanstack/react-router";
import { useAuth } from "@/integrations/firebase/auth-context";
import { isGuestMode } from "@/lib/guestMode";

const PUBLIC_PATHS = ["/", "/onboarding", "/login", "/language", "/terms", "/privacy"];

export function AuthGate() {
  const { ready, user, configured } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    if (!ready) return;
    if (!configured) return;
    if (user) return;
    if (isGuestMode()) return; // les invités peuvent explorer toute l'app
    const path = location.pathname;
    const isPublic = PUBLIC_PATHS.some((p) => path === p || (p !== "/" && path.startsWith(p + "/")));
    if (isPublic) return;
    navigate({ to: "/", replace: true });
  }, [ready, user, configured, location.pathname, navigate]);

  return null;
}
