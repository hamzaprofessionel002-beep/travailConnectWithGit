import { createFileRoute } from "@tanstack/react-router";
import { useFirestoreCollection } from "@/components/admin/useFirestoreCollection";
import { DataTable, type Column } from "@/components/admin/DataTable";
import { Confirm } from "@/components/admin/Confirm";
import { deleteDoc, doc, updateDoc } from "firebase/firestore";
import { getDb } from "@/integrations/firebase/client";
import { useAuth } from "@/integrations/firebase/auth-context";
import { logAdminAction } from "@/lib/admin";
import { toast } from "sonner";
import { Trash2, Check, X, Star } from "lucide-react";

export const Route = createFileRoute("/admin/companies")({ component: Page });
interface Row { id: string; name?: string; category?: string; city?: string; verified?: boolean; premium?: boolean; status?: string; logo?: string; rating?: number }

function Page() {
  const { rows, loading } = useFirestoreCollection<Row>("companies");
  const { user } = useAuth();
  async function patch(id: string, data: Partial<Row>, action: string) {
    await updateDoc(doc(getDb(), "companies", id), data as Record<string, unknown>);
    if (user) await logAdminAction({ uid: user.uid, email: user.email }, `company.${action}`, { type: "company", id });
    toast.success("Mis à jour");
  }
  async function remove(id: string) {
    await deleteDoc(doc(getDb(), "companies", id));
    if (user) await logAdminAction({ uid: user.uid, email: user.email }, "company.delete", { type: "company", id });
    toast.success("Supprimé");
  }
  const cols: Column<Row>[] = [
    { key: "n", header: "Entreprise", render: (r) => (<div className="flex items-center gap-2">{r.logo && <img src={r.logo} className="h-9 w-9 rounded-lg object-cover" alt="" />}<div><p className="font-medium">{r.name ?? "—"}</p><p className="text-xs text-muted-foreground">{r.category ?? "—"}</p></div></div>) },
    { key: "city", header: "Ville", render: (r) => r.city ?? "—" },
    { key: "rt", header: "Note", render: (r) => `${(r.rating ?? 0).toFixed(1)} ★` },
    { key: "a", header: "Actions", render: (r) => (
      <div className="flex gap-1.5">
        <button onClick={() => patch(r.id, { verified: true, status: "approved" }, "approve")} className="p-1.5 rounded-md bg-emerald-500/10 text-emerald-700"><Check className="h-3.5 w-3.5" /></button>
        <button onClick={() => patch(r.id, { status: "rejected" }, "reject")} className="p-1.5 rounded-md bg-red-500/10 text-red-700"><X className="h-3.5 w-3.5" /></button>
        <button onClick={() => patch(r.id, { premium: !r.premium }, "premium")} className="p-1.5 rounded-md bg-amber-500/10 text-amber-700"><Star className="h-3.5 w-3.5" /></button>
        <Confirm message={`Supprimer ${r.name} ?`} onConfirm={() => remove(r.id)}>
          <button className="p-1.5 rounded-md bg-destructive/10 text-destructive"><Trash2 className="h-3.5 w-3.5" /></button>
        </Confirm>
      </div>
    )},
  ];
  return (<div className="space-y-4"><div><h1 className="text-2xl font-bold">Entreprises</h1><p className="text-sm text-muted-foreground">{rows.length} entreprise(s)</p></div><DataTable rows={rows} columns={cols} loading={loading} searchKeys={["name","category","city"]} /></div>);
}
