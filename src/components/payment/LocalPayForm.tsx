import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { PaymentMethod } from "@/lib/subscriptions";

export interface LocalPayData {
  phone: string;
  ref: string;
}

interface Props {
  method: PaymentMethod;
  value: LocalPayData;
  onChange: (v: LocalPayData) => void;
  errors: Partial<Record<keyof LocalPayData, string>>;
}

const LABELS: Partial<Record<PaymentMethod, { title: string; phoneLabel: string; refLabel: string; hint: string }>> = {
  d17: {
    title: "Paiement D17",
    phoneLabel: "Numéro D17 (8 chiffres)",
    refLabel: "Code de confirmation D17",
    hint: "Ouvrez l'app D17, scannez le QR ou saisissez votre code de confirmation.",
  },
  flouci: {
    title: "Paiement Flouci",
    phoneLabel: "Numéro Flouci",
    refLabel: "Référence Flouci",
    hint: "Validez le paiement depuis votre app Flouci.",
  },
  konnect: {
    title: "Paiement Konnect",
    phoneLabel: "Numéro de téléphone",
    refLabel: "Référence Konnect",
    hint: "Recevez un SMS de confirmation Konnect.",
  },
};

export function LocalPayForm({ method, value, onChange, errors }: Props) {
  const cfg = LABELS[method];
  if (!cfg) return null;
  const set = (patch: Partial<LocalPayData>) => onChange({ ...value, ...patch });
  return (
    <div className="space-y-3">
      <div className="rounded-lg border border-primary/30 bg-primary/5 p-3 text-xs text-foreground">
        {cfg.hint}
      </div>
      <div>
        <Label>{cfg.phoneLabel}</Label>
        <Input
          value={value.phone}
          onChange={(e) => set({ phone: e.target.value.replace(/\D/g, "").slice(0, 12) })}
          placeholder="+216 12 345 678"
          inputMode="tel"
        />
        {errors.phone && <p className="mt-1 text-xs text-destructive">{errors.phone}</p>}
      </div>
      <div>
        <Label>{cfg.refLabel}</Label>
        <Input
          value={value.ref}
          onChange={(e) => set({ ref: e.target.value.toUpperCase().slice(0, 24) })}
          placeholder="REF-XXXXXX"
        />
        {errors.ref && <p className="mt-1 text-xs text-destructive">{errors.ref}</p>}
      </div>
    </div>
  );
}

export function validateLocalPay(c: LocalPayData): Partial<Record<keyof LocalPayData, string>> {
  const e: Partial<Record<keyof LocalPayData, string>> = {};
  if (c.phone.replace(/\D/g, "").length < 8) e.phone = "Numéro invalide";
  if (c.ref.trim().length < 4) e.ref = "Référence requise";
  return e;
}
