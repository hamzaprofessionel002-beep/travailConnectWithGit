/**
 * "Mes demandes" — requests the logged-in user has submitted, with
 * edit / delete and detail view showing every quote received for it.
 */
import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { ArrowLeft, Loader2, Inbox, Edit2, Trash2, X, MessageSquare } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/integrations/firebase/auth-context";
import { fetchUserRequests, updateRequest, deleteRequest, fetchQuotesForRequest } from "@/integrations/firebase/services";
import { firebaseErrorToMessage } from "@/integrations/firebase/errors";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useT } from "@/i18n/useT";

export const Route = createFileRoute("/requests")({
  component: MyRequestsPage,
  head: () => ({ meta: [{ title: "Mes demandes — Travail Connect" }] }),
});

interface UserRequest {
  id: string;
  category?: string;
  city?: string;
  description?: string;
  urgency?: "urgent" | "normal";
  status?: string;
  createdAt?: { toMillis?: () => number };
}

interface ReqQuote {
  id: string;
  targetName?: string;
  description?: string;
  status?: string;
  response?: { amount: number; delayDays: number; conditions?: string; message?: string };
}

function MyRequestsPage() {
  const auth = useAuth();
  const t = useT();
  const [requests, setRequests] = useState<UserRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [detail, setDetail] = useState<UserRequest | null>(null);
  const [detailQuotes, setDetailQuotes] = useState<ReqQuote[]>([]);
  const [editFor, setEditFor] = useState<UserRequest | null>(null);
  const [editForm, setEditForm] = useState({ description: "", city: "", category: "" });
  const [confirmDel, setConfirmDel] = useState<UserRequest | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  function load() {
    if (!auth.user) { setLoading(false); return; }
    setLoading(true);
    fetchUserRequests(auth.user.uid)
      .then((r) => setRequests(r as UserRequest[]))
      .finally(() => setLoading(false));
  }
  useEffect(() => { load(); /* eslint-disable-next-line */ }, [auth.user]);

  async function openDetail(r: UserRequest) {
    setDetail(r);
    setDetailQuotes([]);
    try {
      const qs = await fetchQuotesForRequest(r.id);
      setDetailQuotes(qs as ReqQuote[]);
    } catch { /* ignore */ }
  }

  async function saveEdit() {
    if (!editFor) return;
    if (editForm.description.trim().length < 10) return toast.error("Description trop courte");
    setBusyId(editFor.id);
    try {
      await updateRequest(editFor.id, {
        description: editForm.description.trim(),
        city: editForm.city.trim() || undefined,
        category: editForm.category.trim() || undefined,
      });
      toast.success("Demande mise à jour");
      setEditFor(null);
      load();
    } catch (e) { toast.error(firebaseErrorToMessage(e)); }
    finally { setBusyId(null); }
  }

  async function doDelete() {
    if (!confirmDel) return;
    setBusyId(confirmDel.id);
    try {
      await deleteRequest(confirmDel.id);
      toast.success("Demande supprimée");
      setConfirmDel(null);
      setDetail(null);
      load();
    } catch (e) { toast.error(firebaseErrorToMessage(e)); }
    finally { setBusyId(null); }
  }

  if (auth.ready && !auth.user) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center px-4 text-center">
        <p className="text-sm text-muted-foreground mb-3">Connectez-vous pour voir vos demandes.</p>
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
          <h1 className="text-lg font-bold flex-1">{t("menu.myRequests") || "Mes demandes"}</h1>
        </div>
      </div>

      <div className="max-w-lg mx-auto px-4 mt-4">
        {loading ? (
          <div className="flex justify-center py-12"><Loader2 className="animate-spin text-muted-foreground" size={24} /></div>
        ) : requests.length === 0 ? (
          <div className="text-center py-16">
            <Inbox size={40} className="mx-auto text-muted-foreground/40" />
            <p className="mt-3 font-medium">Aucune demande</p>
            <p className="text-sm text-muted-foreground mt-1">Vos demandes envoyées apparaîtront ici.</p>
          </div>
        ) : (
          <div className="space-y-3">
            {requests.map((r) => {
              const editable = !r.status || r.status === "open";
              return (
                <div
                  key={r.id}
                  className="bg-card rounded-xl p-4 border border-border cursor-pointer active:scale-[0.99] transition-transform"
                  onClick={() => openDetail(r)}
                >
                  <div className="flex items-center gap-2 mb-1">
                    <p className="text-sm font-semibold">{r.category ?? "—"}</p>
                    {r.urgency === "urgent" && (
                      <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-destructive/15 text-destructive">URGENT</span>
                    )}
                    <span className={`ms-auto text-[10px] font-bold px-2 py-0.5 rounded-full ${
                      editable ? "bg-primary/10 text-primary" : "bg-muted text-muted-foreground"
                    }`}>
                      {r.status === "accepted" ? "Acceptée" : r.status === "closed" ? "Close" : "Ouverte"}
                    </span>
                  </div>
                  <p className="text-xs text-muted-foreground">{r.city}</p>
                  <p className="text-sm mt-1 line-clamp-2">{r.description}</p>
                  {editable && (
                    <div className="mt-3 flex gap-2" onClick={(e) => e.stopPropagation()}>
                      <Button size="sm" variant="outline" className="flex-1 gap-1" onClick={() => { setEditForm({ description: r.description ?? "", city: r.city ?? "", category: r.category ?? "" }); setEditFor(r); }}>
                        <Edit2 size={14} /> Modifier
                      </Button>
                      <Button size="sm" variant="outline" className="flex-1 gap-1 text-destructive" onClick={() => setConfirmDel(r)}>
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

      {detail && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-foreground/40 backdrop-blur-sm" onClick={() => setDetail(null)}>
          <div className="w-full max-w-lg bg-card rounded-t-2xl p-5 pb-8 max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-semibold">Détails de la demande</h3>
              <button onClick={() => setDetail(null)} className="p-1 rounded-full hover:bg-secondary"><X size={18} /></button>
            </div>
            <div className="space-y-3 text-sm">
              <div>
                <p className="text-xs font-semibold">{detail.category} · {detail.city}</p>
                {detail.createdAt?.toMillis && <p className="text-[10px] text-muted-foreground">Envoyée le {new Date(detail.createdAt.toMillis()).toLocaleString("fr-FR")}</p>}
              </div>
              <p className="text-sm whitespace-pre-wrap text-muted-foreground">{detail.description}</p>

              <div className="pt-3 border-t border-border">
                <p className="text-xs font-semibold mb-2 flex items-center gap-1"><MessageSquare size={12} /> Devis reçus ({detailQuotes.length})</p>
                {detailQuotes.length === 0 ? (
                  <p className="text-xs text-muted-foreground italic">Aucun devis pour le moment.</p>
                ) : (
                  <div className="space-y-2">
                    {detailQuotes.map((q) => (
                      <div key={q.id} className="rounded-lg bg-secondary/60 p-3">
                        <div className="flex items-center justify-between">
                          <p className="text-xs font-semibold">{q.targetName ?? "Pro"}</p>
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-primary/10 text-primary">{q.status}</span>
                        </div>
                        {q.response && (
                          <p className="text-xs mt-1"><strong>{q.response.amount} TND</strong> · {q.response.delayDays} j</p>
                        )}
                        {q.response?.message && <p className="text-[11px] italic mt-1">{q.response.message}</p>}
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {(!detail.status || detail.status === "open") && (
                <div className="flex gap-2 pt-2">
                  <Button size="sm" variant="outline" className="flex-1 gap-1" onClick={() => { setEditForm({ description: detail.description ?? "", city: detail.city ?? "", category: detail.category ?? "" }); setEditFor(detail); setDetail(null); }}>
                    <Edit2 size={14} /> Modifier
                  </Button>
                  <Button size="sm" variant="outline" className="flex-1 gap-1 text-destructive" onClick={() => setConfirmDel(detail)}>
                    <Trash2 size={14} /> Supprimer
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
            <h3 className="font-semibold mb-3">Modifier la demande</h3>
            <div className="space-y-2">
              <Input placeholder="Catégorie" value={editForm.category} onChange={(e) => setEditForm({ ...editForm, category: e.target.value })} />
              <Input placeholder="Ville" value={editForm.city} onChange={(e) => setEditForm({ ...editForm, city: e.target.value })} />
              <textarea value={editForm.description} onChange={(e) => setEditForm({ ...editForm, description: e.target.value })} maxLength={1000}
                className="w-full h-28 p-3 rounded-xl border border-input bg-background text-sm resize-none focus:outline-none focus:ring-2 focus:ring-primary/30" />
            </div>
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
            <h3 className="font-semibold mb-2">Supprimer cette demande ?</h3>
            <p className="text-sm text-muted-foreground mb-4">Cette action est irréversible. Tous les devis associés resteront mais ne pourront plus être liés à cette demande.</p>
            <div className="flex gap-2">
              <Button variant="outline" className="flex-1" onClick={() => setConfirmDel(null)}>Annuler</Button>
              <Button variant="destructive" className="flex-1" onClick={doDelete} disabled={busyId === confirmDel.id}>
                {busyId === confirmDel.id ? <Loader2 size={16} className="animate-spin" /> : "Supprimer"}
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
