/**
 * "Mes devis" — quotes the logged-in user has sent, with pro responses
 * and accept/reject actions. Accepting a quote schedules an appointment.
 */
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { ArrowLeft, Loader2, Inbox, Check, X, CalendarPlus, Edit2, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/integrations/firebase/auth-context";
import {
  fetchUserQuotes,
  setQuoteStatus,
  createAppointment,
  updateQuote,
  deleteQuote,
} from "@/integrations/firebase/services";
import { createNotification } from "@/integrations/firebase/notifications";
import { firebaseErrorToMessage } from "@/integrations/firebase/errors";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useT } from "@/i18n/useT";

export const Route = createFileRoute("/quotes")({
  component: MyQuotesPage,
  head: () => ({ meta: [{ title: "Mes devis — Travail Connect" }] }),
});

interface UserQuote {
  id: string;
  targetType?: "worker" | "company";
  targetId?: string;
  targetName?: string;
  description?: string;
  status?: "pending" | "responded" | "accepted" | "rejected" | "completed";
  response?: { amount: number; delayDays: number; conditions?: string; message?: string };
  userName?: string;
  photos?: string[];
  createdAt?: { toMillis?: () => number };
  respondedAt?: { toMillis?: () => number };
}

function statusLabel(s?: string) {
  switch (s) {
    case "pending": return { label: "En attente", cls: "bg-tc-orange/15 text-tc-orange" };
    case "responded": return { label: "Devis reçu", cls: "bg-primary/15 text-primary" };
    case "accepted": return { label: "Accepté", cls: "bg-tc-green/15 text-tc-green" };
    case "rejected": return { label: "Refusé", cls: "bg-muted text-muted-foreground" };
    case "completed": return { label: "Terminé", cls: "bg-tc-green/15 text-tc-green" };
    default: return { label: "—", cls: "bg-muted text-muted-foreground" };
  }
}

function MyQuotesPage() {
  const auth = useAuth();
  const t = useT();
  const navigate = useNavigate();
  const [quotes, setQuotes] = useState<UserQuote[]>([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [schedFor, setSchedFor] = useState<UserQuote | null>(null);
  const [schedDate, setSchedDate] = useState("");
  const [detail, setDetail] = useState<UserQuote | null>(null);
  const [editFor, setEditFor] = useState<UserQuote | null>(null);
  const [editText, setEditText] = useState("");
  const [confirmDel, setConfirmDel] = useState<UserQuote | null>(null);

  function load() {
    if (!auth.user) { setLoading(false); return; }
    setLoading(true);
    fetchUserQuotes(auth.user.uid)
      .then((q) => setQuotes(q as UserQuote[]))
      .finally(() => setLoading(false));
  }

  useEffect(() => { load(); /* eslint-disable-next-line react-hooks/exhaustive-deps */ }, [auth.user]);

  async function reject(q: UserQuote) {
    setBusyId(q.id);
    try {
      await setQuoteStatus(q.id, "rejected");
      if (q.targetId) {
        await createNotification({
          userId: q.targetId,
          type: "quote",
          icon: "❌",
          title: "Devis refusé",
          message: `${q.userName ?? "Un client"} a refusé votre devis`,
          urgent: false,
          link: "/pro",
          meta: { quoteId: q.id },
        }).catch(() => {});
      }
      toast.success("Devis refusé");
      load();
    } catch (e) {
      toast.error(firebaseErrorToMessage(e));
    } finally {
      setBusyId(null);
    }
  }

  function openSchedule(q: UserQuote) {
    const defaultDate = new Date(Date.now() + 24 * 60 * 60 * 1000);
    defaultDate.setMinutes(0);
    const iso = new Date(defaultDate.getTime() - defaultDate.getTimezoneOffset() * 60000)
      .toISOString()
      .slice(0, 16);
    setSchedDate(iso);
    setSchedFor(q);
  }

  async function confirmAccept() {
    if (!schedFor || !auth.user) return;
    const ts = new Date(schedDate).getTime();
    if (!ts || isNaN(ts)) return toast.error("Date invalide");
    setBusyId(schedFor.id);
    try {
      await setQuoteStatus(schedFor.id, "accepted");
      const apptId = await createAppointment({
        quoteId: schedFor.id,
        proId: schedFor.targetId ?? "",
        proType: (schedFor.targetType ?? "worker") as "worker" | "company",
        proName: schedFor.targetName ?? "Pro",
        clientId: auth.user.uid,
        clientName: auth.profile?.displayName ?? null,
        clientPhone: auth.profile?.phone ?? null,
        description: schedFor.description ?? null,
        scheduledAt: ts,
        amount: schedFor.response?.amount ?? null,
      });
      if (schedFor.targetId) {
        await createNotification({
          userId: schedFor.targetId,
          type: "quote",
          icon: "✅",
          title: "Devis accepté",
          message: `${auth.profile?.displayName ?? "Un client"} a accepté votre devis. RDV planifié.`,
          urgent: false,
          link: "/appointments",
          meta: { quoteId: schedFor.id, appointmentId: apptId },
        }).catch(() => {});
      }
      toast.success("Devis accepté · rendez-vous planifié");
      setSchedFor(null);
      navigate({ to: "/appointments" });
    } catch (e) {
      toast.error(firebaseErrorToMessage(e));
    } finally {
      setBusyId(null);
    }
  }

  async function saveEdit() {
    if (!editFor) return;
    if (editText.trim().length < 10) return toast.error("Description trop courte");
    setBusyId(editFor.id);
    try {
      await updateQuote(editFor.id, { description: editText.trim() });
      toast.success("Devis mis à jour");
      setEditFor(null);
      load();
    } catch (e) {
      toast.error(firebaseErrorToMessage(e));
    } finally { setBusyId(null); }
  }

  async function confirmDelete() {
    if (!confirmDel) return;
    setBusyId(confirmDel.id);
    try {
      await deleteQuote(confirmDel.id);
      toast.success("Devis supprimé");
      setConfirmDel(null);
      setDetail(null);
      load();
    } catch (e) {
      toast.error(firebaseErrorToMessage(e));
    } finally { setBusyId(null); }
  }

  if (auth.ready && !auth.user) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center px-4 text-center">
        <p className="text-sm text-muted-foreground mb-3">{t("auth.loginToView" as never) || "Connectez-vous pour voir vos devis."}</p>
        <Link to="/login" className="px-4 py-2 rounded-xl bg-gradient-brand text-primary-foreground text-sm font-semibold">
          {t("profile.login")}
        </Link>
      </div>
    );
  }

  return (
    <div className="pb-20 min-h-screen">
      <div className="sticky top-0 z-40 bg-card/95 backdrop-blur-md border-b border-border">
        <div className="max-w-lg mx-auto flex items-center gap-3 px-4 py-3">
          <Link to="/profile" className="p-1 -ml-1"><ArrowLeft size={22} /></Link>
          <h1 className="text-lg font-bold flex-1">{t("menu.myQuotes")}</h1>
        </div>
      </div>

      <div className="max-w-lg mx-auto px-4 mt-4">
        {loading ? (
          <div className="flex justify-center py-12"><Loader2 className="animate-spin text-muted-foreground" size={24} /></div>
        ) : quotes.length === 0 ? (
          <div className="text-center py-16">
            <Inbox size={40} className="mx-auto text-muted-foreground/40" />
            <p className="mt-3 font-medium">Aucun devis</p>
            <p className="text-sm text-muted-foreground mt-1">Vos demandes de devis apparaîtront ici.</p>
          </div>
        ) : (
          <div className="space-y-3">
            {quotes.map((q) => {
              const st = statusLabel(q.status);
              return (
                <div
                  key={q.id}
                  className="bg-card rounded-xl p-4 border border-border cursor-pointer active:scale-[0.99] transition-transform"
                  onClick={() => setDetail(q)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => { if (e.key === "Enter") setDetail(q); }}
                >
                  <div className="flex items-center gap-2 mb-1">
                    <p className="text-sm font-semibold flex-1 truncate">{q.targetName ?? "Pro"}</p>
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${st.cls}`}>{st.label}</span>
                  </div>
                  <p className="text-xs text-muted-foreground line-clamp-2">{q.description}</p>

                  {q.response && (
                    <div className="mt-3 rounded-lg bg-secondary/60 p-3 space-y-1">
                      <div className="flex items-center justify-between text-sm">
                        <span className="font-semibold">{q.response.amount} TND</span>
                        <span className="text-xs text-muted-foreground">{q.response.delayDays} jours</span>
                      </div>
                      {q.response.conditions && (
                        <p className="text-[11px] text-muted-foreground line-clamp-1">{q.response.conditions}</p>
                      )}
                    </div>
                  )}

                  {q.status === "responded" && (
                    <div className="mt-3 flex gap-2" onClick={(e) => e.stopPropagation()}>
                      <Button size="sm" className="flex-1 gap-1" onClick={() => openSchedule(q)} disabled={busyId === q.id}>
                        <Check size={14} /> Accepter
                      </Button>
                      <Button size="sm" variant="outline" className="flex-1 gap-1" onClick={() => reject(q)} disabled={busyId === q.id}>
                        <X size={14} /> Refuser
                      </Button>
                    </div>
                  )}
                  {q.status === "pending" && (
                    <div className="mt-3 flex gap-2" onClick={(e) => e.stopPropagation()}>
                      <Button size="sm" variant="outline" className="flex-1 gap-1" onClick={() => { setEditText(q.description ?? ""); setEditFor(q); }} disabled={busyId === q.id}>
                        <Edit2 size={14} /> Modifier
                      </Button>
                      <Button size="sm" variant="outline" className="flex-1 gap-1 text-destructive" onClick={() => setConfirmDel(q)} disabled={busyId === q.id}>
                        <Trash2 size={14} /> Supprimer
                      </Button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {schedFor && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-foreground/40 backdrop-blur-sm" onClick={() => setSchedFor(null)}>
          <div className="w-full max-w-lg bg-card rounded-t-2xl p-5 pb-8" onClick={(e) => e.stopPropagation()}>
            <h3 className="font-semibold mb-3 flex items-center gap-2"><CalendarPlus size={18} /> Planifier le rendez-vous</h3>
            <p className="text-xs text-muted-foreground mb-3">
              {schedFor.targetName} · {schedFor.response?.amount} TND
            </p>
            <Input
              type="datetime-local"
              value={schedDate}
              onChange={(e) => setSchedDate(e.target.value)}
              className="mb-3"
            />
            <div className="flex gap-2">
              <Button variant="outline" className="flex-1" onClick={() => setSchedFor(null)}>Annuler</Button>
              <Button className="flex-1" onClick={confirmAccept} disabled={busyId === schedFor.id}>
                {busyId === schedFor.id ? <Loader2 size={16} className="animate-spin" /> : "Confirmer"}
              </Button>
            </div>
          </div>
        </div>
      )}

      {detail && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-foreground/40 backdrop-blur-sm" onClick={() => setDetail(null)}>
          <div className="w-full max-w-lg bg-card rounded-t-2xl p-5 pb-8 max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-semibold">Détails du devis</h3>
              <button onClick={() => setDetail(null)} className="p-1 rounded-full hover:bg-secondary" aria-label="Fermer"><X size={18} /></button>
            </div>
            <div className="space-y-3 text-sm">
              <div className="flex items-center justify-between">
                <span className="font-semibold">{detail.targetName ?? "Pro"}</span>
                <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${statusLabel(detail.status).cls}`}>{statusLabel(detail.status).label}</span>
              </div>
              {detail.createdAt?.toMillis && (
                <p className="text-xs text-muted-foreground">Envoyé le {new Date(detail.createdAt.toMillis()).toLocaleString("fr-FR")}</p>
              )}
              <div>
                <p className="text-xs font-semibold mb-1">Votre demande</p>
                <p className="text-sm text-muted-foreground whitespace-pre-wrap">{detail.description}</p>
              </div>
              {detail.photos && detail.photos.length > 0 && (
                <div className="grid grid-cols-3 gap-2">
                  {detail.photos.map((u) => <img key={u} src={u} alt="" className="aspect-square rounded-lg object-cover bg-secondary" />)}
                </div>
              )}
              {detail.response ? (
                <div className="rounded-xl bg-secondary/60 p-3 space-y-2">
                  <p className="text-xs font-semibold">Réponse structurée du pro</p>
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-base">{detail.response.amount} TND</span>
                    <span className="text-xs text-muted-foreground">Délai : {detail.response.delayDays} jour{detail.response.delayDays > 1 ? "s" : ""}</span>
                  </div>
                  {detail.response.conditions && (
                    <div><p className="text-[11px] font-semibold">Conditions</p><p className="text-xs text-muted-foreground whitespace-pre-wrap">{detail.response.conditions}</p></div>
                  )}
                  {detail.response.message && (
                    <div><p className="text-[11px] font-semibold">Message</p><p className="text-xs italic whitespace-pre-wrap">{detail.response.message}</p></div>
                  )}
                  {detail.respondedAt?.toMillis && (
                    <p className="text-[10px] text-muted-foreground">Reçu le {new Date(detail.respondedAt.toMillis()).toLocaleString("fr-FR")}</p>
                  )}
                </div>
              ) : (
                <p className="text-xs text-muted-foreground italic">En attente de la réponse du pro…</p>
              )}
              {detail.status === "responded" && (
                <div className="flex gap-2 pt-2">
                  <Button size="sm" className="flex-1 gap-1" onClick={() => { setDetail(null); openSchedule(detail); }}>
                    <Check size={14} /> Accepter
                  </Button>
                  <Button size="sm" variant="outline" className="flex-1 gap-1" onClick={() => { reject(detail); setDetail(null); }}>
                    <X size={14} /> Refuser
                  </Button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {editFor && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-foreground/40 backdrop-blur-sm" onClick={() => setEditFor(null)}>
          <div className="w-full max-w-lg bg-card rounded-t-2xl p-5 pb-8" onClick={(e) => e.stopPropagation()}>
            <h3 className="font-semibold mb-3">Modifier le devis</h3>
            <textarea value={editText} onChange={(e) => setEditText(e.target.value)} maxLength={1000}
              className="w-full h-32 p-3 rounded-xl border border-input bg-background text-sm resize-none focus:outline-none focus:ring-2 focus:ring-primary/30" />
            <div className="flex gap-2 mt-3">
              <Button variant="outline" className="flex-1" onClick={() => setEditFor(null)}>Annuler</Button>
              <Button className="flex-1" onClick={saveEdit} disabled={busyId === editFor.id}>
                {busyId === editFor.id ? <Loader2 size={16} className="animate-spin" /> : "Enregistrer"}
              </Button>
            </div>
          </div>
        </div>
      )}

      {confirmDel && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-foreground/50 backdrop-blur-sm p-4" onClick={() => setConfirmDel(null)}>
          <div className="w-full max-w-sm bg-card rounded-2xl p-5" onClick={(e) => e.stopPropagation()}>
            <h3 className="font-semibold mb-2">Supprimer ce devis ?</h3>
            <p className="text-sm text-muted-foreground mb-4">Cette action est irréversible. Voulez-vous vraiment supprimer cette demande de devis envoyée à {confirmDel.targetName} ?</p>
            <div className="flex gap-2">
              <Button variant="outline" className="flex-1" onClick={() => setConfirmDel(null)}>Annuler</Button>
              <Button variant="destructive" className="flex-1" onClick={confirmDelete} disabled={busyId === confirmDel.id}>
                {busyId === confirmDel.id ? <Loader2 size={16} className="animate-spin" /> : "Supprimer"}
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
