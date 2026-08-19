import { createFileRoute } from "@tanstack/react-router";
import { useFirestoreCollection } from "@/components/admin/useFirestoreCollection";
import { DataTable, type Column } from "@/components/admin/DataTable";
import { Confirm } from "@/components/admin/Confirm";
import { deleteDoc, doc, updateDoc } from "firebase/firestore";
import { getDb } from "@/integrations/firebase/client";
import { useAuth } from "@/integrations/firebase/auth-context";
import { logAdminAction } from "@/lib/admin";
import { toast } from "sonner";
import { Check, X, Trash2, BadgeCheck, Star } from "lucide-react";

export const Route = createFileRoute("/admin/workers")({ component: AdminWorkers });

interface WorkerRow { id: string; name?: string; profession?: string; category?: string; city?: string; rating?: number; verified?: boolean; premium?: boolean; status?: string; avatar?: string }

function AdminWorkers() {
  const { rows, loading } = useFirestoreCollection<WorkerRow>("workers");
  const { user } = useAuth();
  async function patch(id: string, data: Partial<WorkerRow>, action: string) {
    await updateDoc(doc(getDb(), "workers", id), data as Record<string, unknown>);
    if (user) await logAdminAction({ uid: user.uid, email: user.email }, `worker.${action}`, { type: "worker", id });
    toast.success("Mis à jour");
  }
  async function remove(id: string) {
    await deleteDoc(doc(getDb(), "workers", id));
    if (user) await logAdminAction({ uid: user.uid, email: user.email }, "worker.delete", { type: "worker", id });
    toast.success("Supprimé");
  }
  const columns: Column<WorkerRow>[] = [
    { key: "w", header: "Artisan", render: (r) => (
      <div className="flex items-center gap-2">
        {r.avatar && <img src={r.avatar} alt="" className="h-9 w-9 rounded-full object-cover" />}
        <div>
          <p className="font-medium flex items-center gap-1">{r.name ?? "—"}{r.verified && <BadgeCheck className="h-3.5 w-3.5 text-blue-500" />}{r.premium && <Star className="h-3.5 w-3.5 text-amber-500 fill-amber-500" />}</p>
          <p className="text-xs text-muted-foreground">{r.profession ?? r.category ?? "—"}</p>
        </div>
      </div>
    )},
    { key: "city", header: "Ville", render: (r) => r.city ?? "—" },
    { key: "rating", header: "Note", render: (r) => `${(r.rating ?? 0).toFixed(1)} ★` },
    { key: "status", header: "Statut", render: (r) => {
      const s = r.status ?? "approved";
      const cls = s === "approved" ? "bg-emerald-500/15 text-emerald-700" : s === "pending" ? "bg-amber-500/15 text-amber-700" : s === "rejected" ? "bg-red-500/15 text-red-700" : "bg-gray-500/15 text-gray-700";
      return <span className={`text-xs px-2 py-0.5 rounded-full font-semibold ${cls}`}>{s}</span>;
    }},
    { key: "a", header: "Actions", render: (r) => (
      <div className="flex gap-1.5">
        <button onClick={() => patch(r.id, { status: "approved", verified: true }, "approve")} className="p-1.5 rounded-md bg-emerald-500/10 text-emerald-700"><Check className="h-3.5 w-3.5" /></button>
        <button onClick={() => patch(r.id, { status: "rejected" }, "reject")} className="p-1.5 rounded-md bg-red-500/10 text-red-700"><X className="h-3.5 w-3.5" /></button>
        <button onClick={() => patch(r.id, { premium: !r.premium }, "premium")} className="p-1.5 rounded-md bg-amber-500/10 text-amber-700"><Star className="h-3.5 w-3.5" /></button>
        <Confirm message={`Supprimer ${r.name} ?`} onConfirm={() => remove(r.id)}>
          <button className="p-1.5 rounded-md bg-destructive/10 text-destructive"><Trash2 className="h-3.5 w-3.5" /></button>
        </Confirm>
      </div>
    )},
  ];
  return (
    <div className="space-y-4">
      <div><h1 className="text-2xl font-bold">Artisans</h1><p className="text-sm text-muted-foreground">{rows.length} artisan(s)</p></div>
      <DataTable rows={rows} columns={columns} loading={loading} searchKeys={["name","profession","category","city"]} />
    </div>
  );
}
