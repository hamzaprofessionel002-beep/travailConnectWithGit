import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { PLANS } from "@/lib/subscriptions";
import { ArrowLeft, Check, Crown, Sparkles, Zap } from "lucide-react";
import { motion } from "framer-motion";

export const Route = createFileRoute("/premium")({
  head: () => ({
    meta: [
      { title: "Premium — Travail Connect" },
      { name: "description", content: "Plans Premium Travail Connect: Starter, Pro, Business." },
    ],
  }),
  component: PremiumPage,
});

const ICONS = { starter: Zap, pro: Sparkles, business: Crown };

function PremiumPage() {
  const navigate = useNavigate();
  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-900 via-indigo-950 to-purple-950 pb-24 text-white">
      <div className="safe-top sticky top-0 z-10 flex items-center gap-2 bg-slate-900/70 px-3 py-3 backdrop-blur-lg">
        <Button variant="ghost" size="icon" className="text-white hover:bg-white/10" asChild>
          <Link to="/profile"><ArrowLeft className="size-5" /></Link>
        </Button>
        <h1 className="text-base font-semibold">Premium</h1>
      </div>

      <div className="px-5 pt-6 text-center">
        <motion.div initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="mx-auto mb-3 inline-flex size-16 items-center justify-center rounded-2xl bg-gradient-to-br from-amber-400 to-pink-500 shadow-lg">
          <Crown className="size-8" />
        </motion.div>
        <h2 className="text-2xl font-extrabold">Boostez votre activité</h2>
        <p className="mt-2 text-sm text-white/70">
          Plus de visibilité, plus de demandes, plus de revenus.
        </p>
      </div>

      <div className="mt-6 space-y-4 px-4">
        {PLANS.map((plan, i) => {
          const Icon = ICONS[plan.id];
          return (
            <motion.div
              key={plan.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
              className={`relative overflow-hidden rounded-2xl bg-gradient-to-br ${plan.color} p-5 shadow-2xl ${
                plan.popular ? "ring-2 ring-white/50" : ""
              }`}
            >
              {plan.popular && (
                <span className="absolute right-3 top-3 rounded-full bg-white px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-purple-700">
                  ⭐ Le + populaire
                </span>
              )}
              <div className="flex items-center gap-3">
                <div className="rounded-xl bg-white/20 p-2 backdrop-blur"><Icon className="size-5" /></div>
                <div>
                  <div className="text-xl font-bold">{plan.name}</div>
                  <div className="text-xs text-white/80">{plan.tagline}</div>
                </div>
                <div className="ms-auto text-right">
                  <div className="text-3xl font-extrabold leading-none">{plan.priceTND}<span className="text-base">DT</span></div>
                  <div className="text-[11px] text-white/80">/ {plan.period}</div>
                </div>
              </div>
              <ul className="my-4 space-y-1.5">
                {plan.features.map((f) => (
                  <li key={f} className="flex items-start gap-2 text-sm text-white/95">
                    <Check className="mt-0.5 size-4 shrink-0" /><span>{f}</span>
                  </li>
                ))}
              </ul>
              <Button
                onClick={() => navigate({ to: "/checkout", search: { plan: plan.id } })}
                className="w-full bg-white text-slate-900 hover:bg-white/90"
              >
                Choisir {plan.name}
              </Button>
            </motion.div>
          );
        })}
      </div>

      <p className="mt-6 px-6 text-center text-[11px] text-white/60">
        Paiement 100% sécurisé • Annulation à tout moment • Sans engagement
      </p>
    </div>
  );
}
