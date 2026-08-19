import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { PaymentMethodPicker } from "@/components/payment/PaymentMethodPicker";
import { CardForm, validateCard, type CardData } from "@/components/payment/CardForm";
import { LocalPayForm, validateLocalPay, type LocalPayData } from "@/components/payment/LocalPayForm";
import { getPlan, processPayment, type PaymentMethod, type PlanId } from "@/lib/subscriptions";
import { useAuth } from "@/integrations/firebase/auth-context";
import { ArrowLeft, CheckCircle2, ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import { motion } from "framer-motion";

const searchSchema = z.object({
  plan: z.enum(["starter", "pro", "business"]).default("pro"),
});

export const Route = createFileRoute("/checkout")({
  validateSearch: searchSchema,
  head: () => ({ meta: [{ title: "Paiement — Travail Connect" }] }),
  component: CheckoutPage,
});

function CheckoutPage() {
  const { plan: planId } = Route.useSearch();
  const navigate = useNavigate();
  const { user, profile } = useAuth();
  const plan = getPlan(planId as PlanId);

  const [method, setMethod] = useState<PaymentMethod>("d17");
  const [card, setCard] = useState<CardData>({ holder: "", number: "", expiry: "", cvv: "" });
  const [local, setLocal] = useState<LocalPayData>({ phone: profile?.phone ?? "", ref: "" });
  const [errs, setErrs] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState<{ ref: string } | null>(null);

  const isCard = method === "card_tn" || method === "card_intl";
  const isLocal = method === "d17" || method === "flouci" || method === "konnect";
  const isWallet = method === "google_pay" || method === "apple_pay";

  async function handlePay() {
    if (!user) { toast.error("Connectez-vous d'abord."); navigate({ to: "/login" }); return; }
    let details: Record<string, string> = {};
    if (isCard) {
      const e = validateCard(card);
      if (Object.keys(e).length) { setErrs(e); return; }
      details = { holder: card.holder, last4: card.number.replace(/\D/g, "").slice(-4) };
    } else if (isLocal) {
      const e = validateLocalPay(local);
      if (Object.keys(e).length) { setErrs(e); return; }
      details = { phone: local.phone, ref: local.ref };
    } else {
      details = { wallet: method };
    }
    setErrs({});
    setLoading(true);
    try {
      const res = await processPayment({ uid: user.uid, planId: plan.id, method, details });
      setDone({ ref: res.ref });
      toast.success(`Paiement confirmé : ${plan.name} activé !`);
    } catch (err) {
      toast.error((err as Error).message || "Échec du paiement.");
    } finally {
      setLoading(false);
    }
  }

  if (done) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-gradient-to-b from-emerald-50 to-white px-6 text-center dark:from-emerald-950/20 dark:to-background">
        <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: "spring" }} className="mb-6">
          <CheckCircle2 className="size-20 text-emerald-500" />
        </motion.div>
        <h1 className="text-2xl font-bold">Paiement réussi 🎉</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Votre plan <strong>{plan.name}</strong> est actif pour 30 jours.
        </p>
        <p className="mt-1 text-xs text-muted-foreground">Référence : {done.ref}</p>
        <Button className="mt-8 w-full max-w-xs" asChild>
          <Link to="/profile">Retour au profil</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background pb-32">
      <div className="safe-top sticky top-0 z-10 flex items-center gap-2 border-b bg-background/90 px-3 py-3 backdrop-blur-lg">
        <Button variant="ghost" size="icon" asChild>
          <Link to="/premium"><ArrowLeft className="size-5" /></Link>
        </Button>
        <h1 className="text-base font-semibold">Paiement sécurisé</h1>
        <ShieldCheck className="ms-auto size-5 text-emerald-500" />
      </div>

      <div className="space-y-5 p-4">
        {/* Récap */}
        <div className={`relative overflow-hidden rounded-2xl bg-gradient-to-br ${plan.color} p-5 text-white shadow-xl`}>
          <div className="text-xs uppercase tracking-wider text-white/80">Votre commande</div>
          <div className="mt-1 flex items-end justify-between">
            <div>
              <div className="text-xl font-bold">Plan {plan.name}</div>
              <div className="text-xs text-white/80">{plan.tagline}</div>
            </div>
            <div className="text-right">
              <div className="text-3xl font-extrabold">{plan.priceTND}DT</div>
              <div className="text-[11px] text-white/80">/ {plan.period} · 30 jours</div>
            </div>
          </div>
        </div>

        {/* Méthode */}
        <div>
          <h2 className="mb-3 text-sm font-semibold">Méthode de paiement</h2>
          <PaymentMethodPicker value={method} onChange={setMethod} />
        </div>

        {/* Formulaire */}
        <div className="rounded-2xl border bg-card p-4">
          {isCard && <CardForm value={card} onChange={setCard} errors={errs as Partial<Record<keyof CardData, string>>} />}
          {isLocal && <LocalPayForm method={method} value={local} onChange={setLocal} errors={errs as Partial<Record<keyof LocalPayData, string>>} />}
          {isWallet && (
            <div className="py-6 text-center text-sm text-muted-foreground">
              Vous serez redirigé vers {method === "google_pay" ? "Google Pay" : "Apple Pay"} pour confirmer.
            </div>
          )}
        </div>

        <div className="rounded-lg bg-muted/50 p-3 text-[11px] text-muted-foreground">
          🔒 Vos informations sont chiffrées. Travail Connect ne stocke jamais votre numéro complet ni votre CVV.
        </div>
      </div>

      <div className="safe-bottom fixed inset-x-0 bottom-14 z-[60] border-t bg-background/95 p-3 backdrop-blur shadow-2xl">
        <Button onClick={handlePay} disabled={loading} className="h-12 w-full text-base font-bold">
          {loading ? "Traitement…" : `Payer ${plan.priceTND} DT — Confirmer le paiement`}
        </Button>
        <p className="text-[10px] text-center text-muted-foreground mt-1">🔒 Paiement sécurisé · validation immédiate</p>
      </div>
    </div>
  );
}
