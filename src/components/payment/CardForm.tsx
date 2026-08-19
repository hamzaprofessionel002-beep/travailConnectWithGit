import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { luhnCheck } from "@/lib/subscriptions";
import { Lock } from "lucide-react";

export interface CardData {
  holder: string;
  number: string;
  expiry: string;
  cvv: string;
}

interface Props {
  value: CardData;
  onChange: (v: CardData) => void;
  errors: Partial<Record<keyof CardData, string>>;
}

function formatNumber(v: string) {
  const digits = v.replace(/\D/g, "").slice(0, 19);
  return digits.replace(/(.{4})/g, "$1 ").trim();
}
function formatExpiry(v: string) {
  const d = v.replace(/\D/g, "").slice(0, 4);
  if (d.length < 3) return d;
  return `${d.slice(0, 2)}/${d.slice(2)}`;
}

export function CardForm({ value, onChange, errors }: Props) {
  const set = (patch: Partial<CardData>) => onChange({ ...value, ...patch });
  return (
    <div className="space-y-3">
      <div>
        <Label>Titulaire de la carte</Label>
        <Input
          value={value.holder}
          onChange={(e) => set({ holder: e.target.value.toUpperCase() })}
          placeholder="NOM PRÉNOM"
          autoComplete="cc-name"
        />
        {errors.holder && <p className="mt-1 text-xs text-destructive">{errors.holder}</p>}
      </div>
      <div>
        <Label>Numéro de carte</Label>
        <div className="relative">
          <Input
            value={value.number}
            onChange={(e) => set({ number: formatNumber(e.target.value) })}
            placeholder="1234 5678 9012 3456"
            inputMode="numeric"
            autoComplete="cc-number"
          />
          <Lock className="pointer-events-none absolute end-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
        </div>
        {errors.number && <p className="mt-1 text-xs text-destructive">{errors.number}</p>}
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div>
          <Label>Expiration (MM/AA)</Label>
          <Input
            value={value.expiry}
            onChange={(e) => set({ expiry: formatExpiry(e.target.value) })}
            placeholder="12/27"
            inputMode="numeric"
            autoComplete="cc-exp"
          />
          {errors.expiry && <p className="mt-1 text-xs text-destructive">{errors.expiry}</p>}
        </div>
        <div>
          <Label>CVV</Label>
          <Input
            value={value.cvv}
            onChange={(e) => set({ cvv: e.target.value.replace(/\D/g, "").slice(0, 4) })}
            placeholder="123"
            inputMode="numeric"
            autoComplete="cc-csc"
            type="password"
          />
          {errors.cvv && <p className="mt-1 text-xs text-destructive">{errors.cvv}</p>}
        </div>
      </div>
    </div>
  );
}

export function validateCard(c: CardData): Partial<Record<keyof CardData, string>> {
  const e: Partial<Record<keyof CardData, string>> = {};
  if (c.holder.trim().length < 3) e.holder = "Nom requis (min 3 caractères)";
  if (!luhnCheck(c.number)) e.number = "Numéro de carte invalide";
  const m = c.expiry.match(/^(\d{2})\/(\d{2})$/);
  if (!m) e.expiry = "Format MM/AA";
  else {
    const mm = parseInt(m[1], 10), yy = parseInt(m[2], 10);
    if (mm < 1 || mm > 12) e.expiry = "Mois invalide";
    else {
      const exp = new Date(2000 + yy, mm, 0, 23, 59, 59);
      if (exp.getTime() < Date.now()) e.expiry = "Carte expirée";
    }
  }
  if (!/^\d{3,4}$/.test(c.cvv)) e.cvv = "CVV invalide";
  return e;
}
