import { useState } from "react";
import { toast } from "sonner";
import { Rocket, Star, Trophy, Loader2, CheckCircle2 } from "lucide-react";
import { BOOST_OPTIONS, applyBoost, boostStatus, type BoostKind } from "@/lib/boosts";
import { useAuth } from "@/integrations/firebase/auth-context";

const ICON: Record<BoostKind, typeof Rocket> = {
  boost_profile: Rocket,
  top_placement: Star,
  special_badge: Trophy,
};

function formatRemaining(until: number): string {
  const ms = until - Date.now();
  if (ms <= 0) return "";
  const h = Math.floor(ms / 3600000);
  if (h >= 24) return `${Math.floor(h / 24)}j ${h % 24}h`;
  if (h >= 1) return `${h}h`;
  return `${Math.max(1, Math.floor(ms / 60000))}min`;
}

export function BoostProfile() {
  const auth = useAuth();
  const [busy, setBusy] = useState<BoostKind | null>(null);
  const status = boostStatus(auth.profile as unknown as Record<string, unknown>);

  async function handle(kind: BoostKind) {
    if (!auth.user) {
      toast.error("Veuillez vous connecter");
      return;
    }
    setBusy(kind);
    try {
      const res = await applyBoost(auth.user.uid, kind);
      if (!res.ok) {
        toast.error(
          res.reason === "insufficient"
            ? "Solde de coins insuffisant. Gagnez plus de coins !"
            : "Échec du boost",
        );
        return;
      }
      toast.success("Boost activé 🚀");
      // profile re-reads on next auth state change; visual hint via toast
    } finally {
      setBusy(null);
    }
  }

  return (
    <section className="mt-5">
      <h2 className="text-sm font-semibold mb-2 px-1 flex items-center gap-1.5">
        <Rocket size={14} /> Booster ma visibilité
      </h2>
      <div className="space-y-2">
        {BOOST_OPTIONS.map((opt) => {
          const Icon = ICON[opt.kind];
          const active =
            (opt.kind === "boost_profile" && status.boostActive) ||
            (opt.kind === "top_placement" && status.topActive) ||
            (opt.kind === "special_badge" && status.badgeActive);
          const until =
            opt.kind === "boost_profile"
              ? status.boostUntil
              : opt.kind === "top_placement"
                ? status.topUntil
                : status.badgeUntil;
          return (
            <div
              key={opt.kind}
              className="bg-card rounded-xl tc-shadow-card p-3 flex items-center gap-3"
            >
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-amber-100 to-orange-200 flex items-center justify-center text-xl shrink-0">
                {opt.emoji}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold flex items-center gap-1.5">
                  <Icon size={13} />
                  {opt.label}
                </p>
                <p className="text-[11px] text-muted-foreground leading-snug">{opt.description}</p>
                {active && (
                  <p className="text-[10px] text-emerald-600 font-semibold mt-0.5 flex items-center gap-1">
                    <CheckCircle2 size={11} /> Actif · {formatRemaining(until)}
                  </p>
                )}
              </div>
              <button
                onClick={() => handle(opt.kind)}
                disabled={busy !== null || active}
                className="shrink-0 px-3 py-2 rounded-lg bg-gradient-brand text-primary-foreground text-xs font-bold tc-shadow-brand active:scale-95 transition-transform disabled:opacity-60"
              >
                {busy === opt.kind ? (
                  <Loader2 size={14} className="animate-spin" />
                ) : active ? (
                  "Actif"
                ) : (
                  <>🪙 {opt.cost}</>
                )}
              </button>
            </div>
          );
        })}
      </div>
    </section>
  );
}
