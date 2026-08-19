import type { PaymentMethod } from "@/lib/subscriptions";
import { CreditCard, Smartphone, Wallet } from "lucide-react";

interface Method {
  id: PaymentMethod;
  label: string;
  hint: string;
  emoji: string;
  group: "tn" | "intl" | "wallet";
}

const METHODS: Method[] = [
  { id: "d17", label: "D17", hint: "Paiement mobile TN", emoji: "🟣", group: "tn" },
  { id: "flouci", label: "Flouci", hint: "Wallet tunisien", emoji: "🔵", group: "tn" },
  { id: "konnect", label: "Konnect", hint: "Paiement TN", emoji: "🟢", group: "tn" },
  { id: "card_tn", label: "Carte bancaire TN", hint: "e-DINAR / SMT", emoji: "💳", group: "tn" },
  { id: "card_intl", label: "Visa / Mastercard", hint: "International", emoji: "💎", group: "intl" },
  { id: "google_pay", label: "Google Pay", hint: "Paiement rapide", emoji: "🟡", group: "wallet" },
  { id: "apple_pay", label: "Apple Pay", hint: "Touch / Face ID", emoji: "⚪", group: "wallet" },
];

interface Props {
  value: PaymentMethod;
  onChange: (m: PaymentMethod) => void;
}

export function PaymentMethodPicker({ value, onChange }: Props) {
  const groups: { title: string; icon: typeof CreditCard; items: Method[] }[] = [
    { title: "🇹🇳 Méthodes locales (Tunisie)", icon: Smartphone, items: METHODS.filter((m) => m.group === "tn") },
    { title: "🌍 Cartes internationales", icon: CreditCard, items: METHODS.filter((m) => m.group === "intl") },
    { title: "📱 Wallets rapides", icon: Wallet, items: METHODS.filter((m) => m.group === "wallet") },
  ];

  return (
    <div className="space-y-5">
      {groups.map((g) => (
        <div key={g.title}>
          <div className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            {g.title}
          </div>
          <div className="grid grid-cols-2 gap-2">
            {g.items.map((m) => {
              const active = value === m.id;
              return (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => onChange(m.id)}
                  className={`flex items-center gap-2 rounded-xl border p-3 text-left text-sm transition ${
                    active
                      ? "border-primary bg-primary/10 ring-2 ring-primary/30"
                      : "border-border bg-card hover:border-primary/50"
                  }`}
                >
                  <span className="text-xl">{m.emoji}</span>
                  <div className="min-w-0">
                    <div className="truncate font-semibold">{m.label}</div>
                    <div className="truncate text-[11px] text-muted-foreground">{m.hint}</div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
}
