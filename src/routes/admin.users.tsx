import { createFileRoute } from "@tanstack/react-router";
import { useFirestoreCollection } from "@/components/admin/useFirestoreCollection";
import { DataTable, type Column } from "@/components/admin/DataTable";
import { Confirm } from "@/components/admin/Confirm";
import { deleteDoc, doc, updateDoc } from "firebase/firestore";
import { getDb } from "@/integrations/firebase/client";
import { useAuth } from "@/integrations/firebase/auth-context";
import { logAdminAction } from "@/lib/admin";
import { toast } from "sonner";
import { Ban, Trash2, ShieldCheck } from "lucide-react";

export const Route = createFileRoute("/admin/users")({ component: AdminUsers });

interface UserRow {
  id: string;
  email?: string;
  displayName?: string;
  role?: string;
  city?: string;
  phone?: string;
  status?: string;
}

function AdminUsers() {
  const { rows, loading } = useFirestoreCollection<UserRow>("profiles");
  const { user } = useAuth();

  async function setStatus(uid: string, status: string) {
    await updateDoc(doc(getDb(), "profiles", uid), { status });
    if (user) await logAdminAction({ uid: user.uid, email: user.email }, `user.${status}`, { type: "user", id: uid });
    toast.success(`Utilisateur ${status}`);
  }

  async function removeUser(uid: string) {
    await deleteDoc(doc(getDb(), "profiles", uid));
    if (user) await logAdminAction({ uid: user.uid, email: user.email }, "user.delete", { type: "user", id: uid });
    toast.success("Profil supprimé");
  }

  const columns: Column<UserRow>[] = [
    { key: "name", header: "Nom", render: (r) => (
      <div>
        <p className="font-medium">{r.displayName ?? "—"}</p>
        <p className="text-xs text-muted-foreground">{r.email ?? r.phone ?? "—"}</p>
      </div>
    )},
    { key: "role", header: "Rôle", render: (r) => (
      <span className={`text-xs px-2 py-0.5 rounded-full font-semibold ${
        r.role === "admin" ? "bg-red-500/15 text-red-700"
        : r.role === "worker" ? "bg-emerald-500/15 text-emerald-700"
        : r.role === "company" ? "bg-blue-500/15 text-blue-700"
        : "bg-muted text-foreground/70"}`}>{r.role ?? "client"}</span>
    )},
    { key: "city", header: "Ville", render: (r) => r.city ?? "—" },
    { key: "status", header: "Statut", render: (r) => (
      <span className={`text-xs px-2 py-0.5 rounded-full font-semibold ${
        r.status === "banned" ? "bg-red-500/15 text-red-700"
        : r.status === "suspended" ? "bg-amber-500/15 text-amber-700"
        : "bg-emerald-500/15 text-emerald-700"}`}>{r.status ?? "active"}</span>
    )},
    { key: "actions", header: "Actions", render: (r) => (
      <div className="flex gap-1.5">
        <Confirm message={`Suspendre ${r.displayName ?? "cet utilisateur"} ?`} danger={false} onConfirm={() => setStatus(r.id, "suspended")}>
          <button className="p-1.5 rounded-md bg-amber-500/10 text-amber-700 hover:bg-amber-500/20" title="Suspendre"><Ban className="h-3.5 w-3.5" /></button>
        </Confirm>
        <Confirm message={`Bannir ${r.displayName ?? "cet utilisateur"} ?`} onConfirm={() => setStatus(r.id, "banned")}>
          <button className="p-1.5 rounded-md bg-red-500/10 text-red-700 hover:bg-red-500/20" title="Bannir"><ShieldCheck className="h-3.5 w-3.5" /></button>
        </Confirm>
        <Confirm message={`Supprimer définitivement ce profil ?`} onConfirm={() => removeUser(r.id)}>
          <button className="p-1.5 rounded-md bg-destructive/10 text-destructive hover:bg-destructive/20" title="Supprimer"><Trash2 className="h-3.5 w-3.5" /></button>
        </Confirm>
      </div>
    )},
  ];

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-bold">Utilisateurs</h1>
        <p className="text-sm text-muted-foreground">{rows.length} compte(s) au total</p>
      </div>
      <DataTable rows={rows} columns={columns} loading={loading} searchKeys={["displayName", "email", "city", "role"]} />
    </div>
  );
}