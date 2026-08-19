import { createFileRoute } from "@tanstack/react-router";
import { useFirestoreCollection } from "@/components/admin/useFirestoreCollection";
import { DataTable, type Column } from "@/components/admin/DataTable";
import { Confirm } from "@/components/admin/Confirm";
import { deleteDoc, doc, updateDoc } from "firebase/firestore";
import { getDb } from "@/integrations/firebase/client";
import { useAuth } from "@/integrations/firebase/auth-context";
import { logAdminAction } from "@/lib/admin";
import { toast } from "sonner";
import { Trash2 } from "lucide-react";

export const Route = createFileRoute("/admin/requests")({ component: Page });
interface Row { id: string; title?: string; description?: string; clientName?: string; category?: string; city?: string; status?: string }
const STATUSES = ["pending","accepted","completed","cancelled"];

function Page() {
  const { rows, loading } = useFirestoreCollection<Row>("requests");
  const { user } = useAuth();
  async function setStatus(id: string, status: string) {
    await updateDoc(doc(getDb(), "requests", id), { status });
    if (user) await logAdminAction({ uid: user.uid, email: user.email }, `request.status.${status}`, { type: "request", id });
  }
  async function remove(id: string) {
    await deleteDoc(doc(getDb(), "requests", id));
    if (user) await logAdminAction({ uid: user.uid, email: user.email }, "request.delete", { type: "request", id });
    toast.success("Supprimée");
  }
  const cols: Column<Row>[] = [
    { key: "t", header: "Demande", render: (r) => (<div><p className="font-medium line-clamp-1">{r.title ?? "—"}</p><p className="text-xs text-muted-foreground line-clamp-1">{r.description ?? ""}</p></div>) },
    { key: "c", header: "Client", render: (r) => r.clientName ?? "—" },
    { key: "cat", header: "Catégorie", render: (r) => r.category ?? "—" },
    { key: "city", header: "Ville", render: (r) => r.city ?? "—" },
    { key: "s", header: "Statut", render: (r) => (<select value={r.status ?? "pending"} onChange={(e) => setStatus(r.id, e.target.value)} className="text-xs px-2 py-1 rounded-md border border-border bg-background">{STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}</select>) },
    { key: "a", header: "Actions", render: (r) => (<Confirm message="Supprimer cette demande ?" onConfirm={() => remove(r.id)}><button className="p-1.5 rounded-md bg-destructive/10 text-destructive"><Trash2 className="h-3.5 w-3.5" /></button></Confirm>) },
  ];
  return (<div className="space-y-4"><div><h1 className="text-2xl font-bold">Demandes</h1><p className="text-sm text-muted-foreground">{rows.length} demande(s)</p></div><DataTable rows={rows} columns={cols} loading={loading} searchKeys={["title","clientName","category","city","status"]} /></div>);
}
