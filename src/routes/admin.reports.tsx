import { createFileRoute } from "@tanstack/react-router";
import { useFirestoreCollection } from "@/components/admin/useFirestoreCollection";
import { DataTable, type Column } from "@/components/admin/DataTable";
import { Confirm } from "@/components/admin/Confirm";
import { addDoc, collection, deleteDoc, doc, serverTimestamp, updateDoc } from "firebase/firestore";
import { getDb } from "@/integrations/firebase/client";
import { useAuth } from "@/integrations/firebase/auth-context";
import { logAdminAction } from "@/lib/admin";
import { toast } from "sonner";
import { Ban, Trash2, Bell } from "lucide-react";

export const Route = createFileRoute("/admin/reports")({ component: Page });
interface Row { id: string; reason?: string; targetType?: string; targetId?: string; targetName?: string; reporterName?: string; status?: string }

function Page() {
  const { rows, loading } = useFirestoreCollection<Row>("reports");
  const { user } = useAuth();
  async function suspend(uid: string) {
    await updateDoc(doc(getDb(), "profiles", uid), { status: "suspended" });
    if (user) await logAdminAction({ uid: user.uid, email: user.email }, "report.suspend", { type: "user", id: uid });
    toast.success("Suspendu");
  }
  async function deleteContent(t: string, id: string) {
    try { await deleteDoc(doc(getDb(), t, id)); toast.success("Supprimé"); } catch (e) { toast.error((e as Error).message); }
    if (user) await logAdminAction({ uid: user.uid, email: user.email }, "report.deleteContent", { type: t, id });
  }
  async function warn(uid: string) {
    await addDoc(collection(getDb(), "notifications"), { userId: uid, type: "warning", title: "Avertissement", body: "Votre compte a reçu un avertissement.", read: false, createdAt: serverTimestamp() });
    toast.success("Avertissement envoyé");
  }
  async function dismiss(id: string) { await updateDoc(doc(getDb(), "reports", id), { status: "resolved" }); }
  const cols: Column<Row>[] = [
    { key: "r", header: "Raison", render: (r) => r.reason ?? "—" },
    { key: "t", header: "Cible", render: (r) => (<div><p className="text-sm">{r.targetName ?? r.targetId ?? "—"}</p><p className="text-xs text-muted-foreground">{r.targetType ?? "—"}</p></div>) },
    { key: "by", header: "Signalé par", render: (r) => r.reporterName ?? "—" },
    { key: "s", header: "Statut", render: (r) => <span className={`text-xs px-2 py-0.5 rounded-full font-semibold ${r.status === "resolved" ? "bg-emerald-500/15 text-emerald-700" : "bg-amber-500/15 text-amber-700"}`}>{r.status ?? "open"}</span> },
    { key: "a", header: "Actions", render: (r) => (
      <div className="flex flex-wrap gap-1.5">
        {r.targetType === "profiles" && r.targetId && <button onClick={() => warn(r.targetId!)} className="p-1.5 rounded-md bg-amber-500/10 text-amber-700"><Bell className="h-3.5 w-3.5" /></button>}
        {r.targetType === "profiles" && r.targetId && <Confirm message="Suspendre ?" onConfirm={() => suspend(r.targetId!)}><button className="p-1.5 rounded-md bg-red-500/10 text-red-700"><Ban className="h-3.5 w-3.5" /></button></Confirm>}
        {r.targetType && r.targetId && <Confirm message="Supprimer le contenu ?" onConfirm={() => deleteContent(r.targetType!, r.targetId!)}><button className="p-1.5 rounded-md bg-destructive/10 text-destructive"><Trash2 className="h-3.5 w-3.5" /></button></Confirm>}
        <button onClick={() => dismiss(r.id)} className="text-xs px-2 py-1 rounded-md bg-emerald-500/10 text-emerald-700">Résoudre</button>
      </div>
    )},
  ];
  return (<div className="space-y-4"><div><h1 className="text-2xl font-bold">Signalements</h1><p className="text-sm text-muted-foreground">{rows.length} signalement(s)</p></div><DataTable rows={rows} columns={cols} loading={loading} searchKeys={["reason","targetName","reporterName"]} emptyHint="Aucun signalement" /></div>);
}
