/**
 * Écran d'authentification minimaliste.
 * Remplace l'ancien onboarding/sélection de rôle.
 * - Connexion (sans rôle)
 * - Inscription (le rôle est demandé sur /login?mode=signup)
 * - Continuer en invité
 */
import { Link, useNavigate } from "@tanstack/react-router";
import { setGuestMode } from "@/lib/guestMode";

export function AuthLanding() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col items-center justify-center px-6">
      <div className="w-full max-w-sm flex flex-col items-center text-center">
        <div className="w-16 h-16 rounded-2xl bg-gradient-brand flex items-center justify-center shadow-lg mb-5">
          <span className="text-primary-foreground font-extrabold text-lg">TC</span>
        </div>
        <h1 className="text-2xl font-extrabold tracking-tight">Travail Connect</h1>
        <p className="mt-2 text-sm text-muted-foreground leading-relaxed">
          Trouvez un artisan ou proposez vos services en quelques secondes.
        </p>

        <div className="mt-8 w-full space-y-3">
          <button
            onClick={() => navigate({ to: "/login", search: { mode: "signin" } as never })}
            className="w-full h-12 rounded-2xl bg-primary text-primary-foreground font-semibold active:scale-[0.98] transition"
          >
            Se connecter
          </button>
          <button
            onClick={() => navigate({ to: "/login", search: { mode: "signup", role: "client" } as never })}
            className="w-full h-12 rounded-2xl bg-secondary text-foreground font-semibold active:scale-[0.98] transition"
          >
            Créer un compte
          </button>
          <button
            onClick={() => {
              setGuestMode(true);
              navigate({ to: "/" });
            }}
            className="w-full h-11 rounded-xl text-sm text-muted-foreground hover:text-foreground underline underline-offset-4"
          >
            Continuer en invité
          </button>
        </div>

        <p className="mt-6 text-[11px] text-muted-foreground">
          En continuant vous acceptez nos{" "}
          <Link to="/terms" className="text-primary underline">conditions</Link>.
        </p>
      </div>
    </div>
  );
}
