/**
 * "Mes rendez-vous" — appointments for the logged-in user, both as client
 * and as pro. Status workflow: scheduled → in_progress → completed (or
 * cancelled).
 */
import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { ArrowLeft, Loader2, CalendarClock, Play, CheckCircle2, X } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/integrations/firebase/auth-context";
import { useT } from "@/i18n/useT";
import {
  fetchUserAppointments,
  fetchProAppointments,
  updateAppointmentStatus,
} from "@/integrations/firebase/services";
import { firebaseErrorToMessage } from "@/integrations/firebase/errors";
import { Button } from "@/components/ui/button";
import { useModules } from "@/hooks/useModules";

export const Route = createFileRoute("/appointments")({
  component: AppointmentsPage,
  head: () => ({ meta: [{ title: "Mes rendez-vous — Travail Connect" }] }),
});

interface Appt {
  id: string;
  proId?: string;
  proName?: string;
  clientId?: string;
  clientName?: string;
  clientPhone?: string;
  description?: string;
  scheduledAt?: number;
  amount?: number;
  status?: "scheduled" | "in_progress" | "completed" | "cancelled";
}

function fmtDate(ms?: number) {
  if (!ms) return "—";
  return new Date(ms).toLocaleString("fr-FR", {
    weekday: "short", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit",
  });
}
function statusLabel(s?: string) {
  switch (s) {
    case "scheduled": return { label: "Planifié", cls: "bg-primary/15 text-primary" };
    case "in_progress": return { label: "En cours", cls: "bg-tc-orange/15 text-tc-orange" };
    case "completed": return { label: "Terminé", cls: "bg-tc-green/15 text-tc-green" };
    case "cancelled": return { label: "Annulé", cls: "bg-muted text-muted-foreground" };
    default: return { label: "—", cls: "bg-muted text-muted-foreground" };
  }
}

function AppointmentsPage() {
  const auth = useAuth();
  const t = useT();
  const { isPro } = useModules();
  const [tab, setTab] = useState<"client" | "pro">("client");
  const [items, setItems] = useState<Appt[]>([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);

  function load() {
    if (!auth.user) { setLoading(false); return; }
    setLoading(true);
    const fn = tab === "pro" ? fetchProAppointments : fetchUserAppointments;
    fn(auth.user.uid)
      .then((rows) => {
        const sorted = (rows as Appt[]).sort((a, b) => (b.scheduledAt ?? 0) - (a.scheduledAt ?? 0));
        setItems(sorted);
      })
      .finally(() => setLoading(false));
  }

  useEffect(() => { load(); /* eslint-disable-next-line react-hooks/exhaustive-deps */ }, [auth.user, tab]);

  // Reminder toast — affiche le délai restant pour le prochain RDV planifié.
  useEffect(() => {
    if (!items.length) return;
    const now = Date.now();
    const next = items
      .filter((a) => a.status === "scheduled" && (a.scheduledAt ?? 0) > now)
      .sort((a, b) => (a.scheduledAt ?? 0) - (b.scheduledAt ?? 0))[0];
    if (!next?.scheduledAt) return;
    const ms = next.scheduledAt - now;
    const days = Math.floor(ms / 86_400_000);
    const hours = Math.floor((ms % 86_400_000) / 3_600_000);
    const who = tab === "pro" ? (next.clientName ?? "votre client") : (next.proName ?? "votre pro");
    toast(`⏰ Rappel rendez-vous`, {
      description: `Il vous reste ${days} jour${days > 1 ? "s" : ""} et ${hours} heure${hours > 1 ? "s" : ""} avant votre RDV avec ${who}.`,
      duration: 6000,
    });
  }, [items, tab]);

  async function update(id: string, status: Appt["status"]) {
    if (!status) return;
    setBusyId(id);
    try {
      await updateAppointmentStatus(id, status);
      toast.success("Statut mis à jour");
      load();
    } catch (e) {
      toast.error(firebaseErrorToMessage(e));
    } finally {
      setBusyId(null);
    }
  }

  if (auth.ready && !auth.user) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center px-4 text-center">
        <p className="text-sm text-muted-foreground mb-3">Connectez-vous pour voir vos rendez-vous.</p>
        <Link to="/login" className="px-4 py-2 rounded-xl bg-gradient-brand text-primary-foreground text-sm font-semibold">
          Se connecter
        </Link>
      </div>
    );
  }

  return (
    <div className="pb-20 min-h-screen">
      <div className="sticky top-0 z-40 bg-card/95 backdrop-blur-md border-b border-border">
        <div className="max-w-lg mx-auto flex items-center gap-3 px-4 py-3">
          <Link to="/profile" className="p-1 -ml-1"><ArrowLeft size={22} /></Link>
          <h1 className="text-lg font-bold flex-1">{t("menu.myAppointments")}</h1>
        </div>
        {isPro && (
          <div className="max-w-lg mx-auto px-4 pb-2 flex gap-1">
            <button
              onClick={() => setTab("client")}
              className={`flex-1 text-xs font-semibold py-2 rounded-lg transition-colors ${tab === "client" ? "bg-primary text-primary-foreground" : "bg-secondary text-muted-foreground"}`}
            >Côté client</button>
            <button
              onClick={() => setTab("pro")}
              className={`flex-1 text-xs font-semibold py-2 rounded-lg transition-colors ${tab === "pro" ? "bg-primary text-primary-foreground" : "bg-secondary text-muted-foreground"}`}
            >Côté pro</button>
          </div>
        )}
      </div>

      <div className="max-w-lg mx-auto px-4 mt-4">
        {loading ? (
          <div className="flex justify-center py-12"><Loader2 className="animate-spin text-muted-foreground" size={24} /></div>
        ) : items.length === 0 ? (
          <div className="text-center py-16">
            <CalendarClock size={40} className="mx-auto text-muted-foreground/40" />
            <p className="mt-3 font-medium">Aucun rendez-vous</p>
            <p className="text-sm text-muted-foreground mt-1">Les rendez-vous planifiés apparaîtront ici.</p>
          </div>
        ) : (
          <div className="space-y-3">
            {items.map((a) => {
              const st = statusLabel(a.status);
              const other = tab === "pro" ? (a.clientName ?? "Client") : (a.proName ?? "Pro");
              return (
                <div key={a.id} className="bg-card rounded-xl p-4 border border-border">
                  <div className="flex items-center gap-2 mb-1">
                    <p className="text-sm font-semibold flex-1 truncate">{other}</p>
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${st.cls}`}>{st.label}</span>
                  </div>
                  <p className="text-xs text-muted-foreground flex items-center gap-1">
                    <CalendarClock size={12} /> {fmtDate(a.scheduledAt)}
                  </p>
                  {a.description && <p className="text-xs mt-1 line-clamp-2">{a.description}</p>}
                  {a.amount != null && <p className="text-xs font-medium mt-1">{a.amount} TND</p>}
                  {tab === "pro" && a.clientPhone && (
                    <p className="text-[11px] text-muted-foreground mt-1">📞 {a.clientPhone}</p>
                  )}

                  <div className="mt-3 flex flex-wrap gap-2">
                    {a.status === "scheduled" && (
                      <>
                        {tab === "pro" && (
                          <Button size="sm" variant="outline" className="gap-1" onClick={() => update(a.id, "in_progress")} disabled={busyId === a.id}>
                            <Play size={14} /> Démarrer
                          </Button>
                        )}
                        <Button size="sm" variant="outline" className="gap-1" onClick={() => update(a.id, "cancelled")} disabled={busyId === a.id}>
                          <X size={14} /> Annuler
                        </Button>
                      </>
                    )}
                    {a.status === "in_progress" && tab === "pro" && (
                      <Button size="sm" className="gap-1" onClick={() => update(a.id, "completed")} disabled={busyId === a.id}>
                        <CheckCircle2 size={14} /> Terminer
                      </Button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
