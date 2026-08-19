/**
 * Modal shown after Google sign-in to force role selection.
 */
import { useState } from "react";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { UserRole } from "@/integrations/firebase/auth-context";

interface Props {
  onSelect: (role: UserRole) => Promise<void>;
}

export function GoogleRoleSelector({ onSelect }: Props) {
  const [role, setRole] = useState<UserRole>("client");
  const [loading, setLoading] = useState(false);

  async function handleContinue() {
    setLoading(true);
    await onSelect(role);
    setLoading(false);
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="absolute inset-0 bg-foreground/40 backdrop-blur-sm" />
      <div className="relative w-full max-w-sm mx-4 bg-card rounded-2xl p-6 space-y-5 animate-in zoom-in-95 duration-200">
        <div className="text-center">
          <p className="text-2xl mb-1">👋</p>
          <h2 className="text-lg font-bold">Bienvenue !</h2>
          <p className="text-xs text-muted-foreground mt-1">Choisissez votre rôle pour continuer</p>
        </div>

        <div className="grid grid-cols-1 gap-2">
          {(["client", "worker", "company"] as const).map((r) => (
            <button
              key={r}
              type="button"
              onClick={() => setRole(r)}
              className={`p-4 rounded-xl border-2 text-start transition-all ${
                role === r ? "border-primary bg-primary/5" : "border-border bg-card"
              }`}
            >
              <div className="text-sm font-semibold">
                {r === "client" ? "👤 Client" : r === "worker" ? "👷 Artisan" : "🏢 Entreprise"}
              </div>
              <div className="text-xs text-muted-foreground mt-0.5">
                {r === "client"
                  ? "Je cherche un professionnel"
                  : r === "worker"
                    ? "Je propose mes services"
                    : "Je représente une entreprise"}
              </div>
            </button>
          ))}
        </div>

        <Button
          onClick={handleContinue}
          disabled={loading}
          className="w-full bg-gradient-brand text-primary-foreground hover:opacity-95 h-12"
        >
          {loading ? <Loader2 className="animate-spin" size={16} /> : "Continuer →"}
        </Button>
      </div>
    </div>
  );
}
