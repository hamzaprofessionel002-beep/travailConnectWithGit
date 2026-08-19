/**
 * Phase 2 — 3 boutons rapides pour qu'un artisan déclare sa disponibilité.
 * Auto-expiration 24h via `setQuickStatus`.
 * À placer sur /profile (rôle worker).
 */
import { useEffect, useState } from "react";
import { CheckCircle2, XCircle, HelpCircle, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { getAvailability, setQuickStatus, STATUS_LABEL, type AvailabilityDoc } from "@/lib/availability";

interface Props { workerId: string }

export function AvailabilityQuickStatus({ workerId }: Props) {
  const [a, setA] = useState<AvailabilityDoc | null>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    getAvailability(workerId).then((r) => { setA(r); setLoading(false); });
  }, [workerId]);

  async function update(status: "available" | "busy" | "to_confirm") {
    setBusy(true);
    try {
      await setQuickStatus(workerId, status);
      toast.success(`Statut : ${STATUS_LABEL[status]}`);
      const next = await getAvailability(workerId);
      setA(next);
    } catch (e) {
      toast.error((e as Error).message);
    } finally { setBusy(false); }
  }

  if (loading) return <div className="h-24 rounded-xl bg-muted animate-pulse" />;

  const buttons = [
    { v: "available" as const, label: "Disponible", icon: CheckCircle2, cls: "border-emerald-500 bg-emerald-50 text-emerald-700" },
    { v: "busy" as const,      label: "Occupé",     icon: XCircle,      cls: "border-amber-500 bg-amber-50 text-amber-700" },
    { v: "to_confirm" as const,label: "À confirmer", icon: HelpCircle,  cls: "border-muted bg-muted text-foreground" },
  ];

  return (
    <div className="rounded-2xl border border-border p-4 bg-card">
      <div className="flex items-center justify-between mb-3">
        <h3 className="font-bold text-sm">Ma disponibilité</h3>
        {a?.expiresAt && (
          <span className="text-[10px] text-muted-foreground">
            expire {new Date(a.expiresAt.toMillis()).toLocaleString("fr-FR")}
          </span>
        )}
      </div>
      <div className="grid grid-cols-3 gap-2">
        {buttons.map((b) => {
          const Icon = b.icon;
          const active = a?.status === b.v;
          return (
            <button
              key={b.v}
              type="button"
              disabled={busy}
              onClick={() => update(b.v)}
              className={`p-3 rounded-xl border-2 transition-all flex flex-col items-center gap-1 active:scale-95 ${
                active ? b.cls : "border-border bg-card text-muted-foreground"
              }`}
            >
              {busy && active ? <Loader2 className="h-5 w-5 animate-spin" /> : <Icon className="h-5 w-5" />}
              <span className="text-xs font-semibold">{b.label}</span>
            </button>
          );
        })}
      </div>
      <p className="text-[11px] text-muted-foreground mt-3">
        Le statut « Disponible » et « Occupé » expire automatiquement après 24h.
      </p>
    </div>
  );
}