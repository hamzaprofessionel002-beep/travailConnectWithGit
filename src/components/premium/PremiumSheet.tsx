import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { PLANS, type PlanId } from "@/lib/subscriptions";
import { Check, Crown, Sparkles, Zap } from "lucide-react";
import { useNavigate } from "@tanstack/react-router";
import { motion } from "framer-motion";

interface Props {
  open: boolean;
  onOpenChange: (v: boolean) => void;
}

const ICONS: Record<PlanId, typeof Crown> = {
  starter: Zap,
  pro: Sparkles,
  business: Crown,
};

export function PremiumSheet({ open, onOpenChange }: Props) {
  const navigate = useNavigate();

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="bottom" className="h-[92vh] overflow-y-auto rounded-t-3xl border-0 bg-gradient-to-b from-slate-900 via-indigo-950 to-purple-950 p-0 text-white">
        <div className="sticky top-0 z-10 bg-gradient-to-b from-slate-900/95 to-transparent px-5 pb-4 pt-6 backdrop-blur-sm">
          <SheetHeader>
            <SheetTitle className="text-center text-2xl font-bold text-white">
              ✨ Passez Premium
            </SheetTitle>
            <p className="text-center text-sm text-white/70">
              Débloquez tout le potentiel de Travail Connect
            </p>
          </SheetHeader>
        </div>

        <div className="space-y-4 px-4 pb-10">
          {PLANS.map((plan, i) => {
            const Icon = ICONS[plan.id];
            return (
              <motion.button
                key={plan.id}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.08 }}
                onClick={() => {
                  onOpenChange(false);
                  navigate({ to: "/checkout", search: { plan: plan.id } });
                }}
                className={`relative w-full overflow-hidden rounded-2xl bg-gradient-to-br ${plan.color} p-5 text-left shadow-xl transition-transform active:scale-[0.98] ${
                  plan.popular ? "ring-2 ring-white/40" : ""
                }`}
              >
                {plan.popular && (
                  <span className="absolute right-3 top-3 rounded-full bg-white/95 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-purple-700">
                    ⭐ Populaire
                  </span>
                )}
                <div className="flex items-center gap-3">
                  <div className="rounded-xl bg-white/20 p-2 backdrop-blur">
                    <Icon className="size-5 text-white" />
                  </div>
                  <div>
                    <div className="text-lg font-bold">{plan.name}</div>
                    <div className="text-xs text-white/80">{plan.tagline}</div>
                  </div>
                  <div className="ms-auto text-right">
                    <div className="text-2xl font-extrabold leading-none">{plan.priceTND}DT</div>
                    <div className="text-[11px] text-white/80">/ {plan.period}</div>
                  </div>
                </div>

                <ul className="mt-4 space-y-1.5">
                  {plan.features.map((f) => (
                    <li key={f} className="flex items-start gap-2 text-sm text-white/95">
                      <Check className="mt-0.5 size-4 shrink-0" />
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>

                <div className="mt-4 rounded-lg bg-white/15 px-3 py-2 text-center text-xs font-semibold backdrop-blur">
                  Choisir {plan.name} →
                </div>
              </motion.button>
            );
          })}

          <p className="px-2 pt-2 text-center text-[11px] text-white/50">
            Paiement sécurisé • Annulation à tout moment • Sans engagement
          </p>
        </div>
      </SheetContent>
    </Sheet>
  );
}
