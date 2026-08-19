/**
 * Phase 4/5 — Badge "Vérifié Pro" + tier de fidélité (Bronze → Diamant).
 */
import { BadgeCheck, Crown, Medal, Award, Gem } from "lucide-react";
import type { LoyaltyTier } from "@/lib/loyalty";

const TIER_VISUAL: Record<LoyaltyTier, { label: string; cls: string; Icon: typeof Crown }> = {
  diamond: { label: "Diamant", cls: "bg-gradient-to-r from-cyan-200 to-blue-200 text-blue-900", Icon: Gem },
  gold:    { label: "Or",      cls: "bg-amber-100 text-amber-800", Icon: Crown },
  silver:  { label: "Argent",  cls: "bg-zinc-100 text-zinc-700",   Icon: Award },
  bronze:  { label: "Bronze",  cls: "bg-orange-100 text-orange-700", Icon: Medal },
};

export function VerifiedProBadge({ verified, tier }: { verified?: boolean; tier?: LoyaltyTier }) {
  return (
    <div className="inline-flex items-center gap-1">
      {verified && (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-700 text-[10px] font-semibold">
          <BadgeCheck className="h-3 w-3" /> Vérifié
        </span>
      )}
      {tier && (() => {
        const v = TIER_VISUAL[tier];
        const Icon = v.Icon;
        return (
          <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold ${v.cls}`}>
            <Icon className="h-3 w-3" /> {v.label}
          </span>
        );
      })()}
    </div>
  );
}
