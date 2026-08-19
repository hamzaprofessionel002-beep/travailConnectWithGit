import { createFileRoute } from "@tanstack/react-router";
import { useFirestoreCollection } from "@/components/admin/useFirestoreCollection";
import { DataTable, type Column } from "@/components/admin/DataTable";
import { Confirm } from "@/components/admin/Confirm";
import { deleteDoc, doc, updateDoc } from "firebase/firestore";
import { getDb } from "@/integrations/firebase/client";
import { useAuth } from "@/integrations/firebase/auth-context";
import { logAdminAction } from "@/lib/admin";
import { toast } from "sonner";
import { Trash2, EyeOff } from "lucide-react";

export const Route = createFileRoute("/admin/reviews")({ component: Page });
interface Row { id: string; rating?: number; text?: string; authorName?: string; targetName?: string; hidden?: boolean }

function Page() {
  const { rows, loading } = useFirestoreCollection<Row>("reviews");
  const { user } = useAuth();
  async function hide(id: string) { await updateDoc(doc(getDb(), "reviews", id), { hidden: true }); if (user) await logAdminAction({ uid: user.uid, email: user.email }, "review.hide", { type: "review", id }); toast.success("Masqué"); }
  async function remove(id: string) { await deleteDoc(doc(getDb(), "reviews", id)); if (user) await logAdminAction({ uid: user.uid, email: user.email }, "review.delete", { type: "review", id }); toast.success("Supprimé"); }
  const cols: Column<Row>[] = [
    { key: "r", header: "Note", render: (r) => `${r.rating ?? 0} ★` },
    { key: "t", header: "Commentaire", render: (r) => <p className="line-clamp-2 max-w-md">{r.text ?? "—"}</p> },
    { key: "by", header: "Auteur", render: (r) => r.authorName ?? "—" },
    { key: "tg", header: "Cible", render: (r) => r.targetName ?? "—" },
    { key: "v", header: "Visible", render: (r) => r.hidden ? <span className="text-xs text-amber-600">Masqué</span> : <span className="text-xs text-emerald-600">Public</span> },
    { key: "a", header: "Actions", render: (r) => (<div className="flex gap-1.5"><button onClick={() => hide(r.id)} className="p-1.5 rounded-md bg-amber-500/10 text-amber-700"><EyeOff className="h-3.5 w-3.5" /></button><Confirm message="Supprimer ?" onConfirm={() => remove(r.id)}><button className="p-1.5 rounded-md bg-destructive/10 text-destructive"><Trash2 className="h-3.5 w-3.5" /></button></Confirm></div>) },
  ];
  return (<div className="space-y-4"><div><h1 className="text-2xl font-bold">Avis & Commentaires</h1><p className="text-sm text-muted-foreground">{rows.length} avis</p></div><DataTable rows={rows} columns={cols} loading={loading} searchKeys={["text","authorName","targetName"]} emptyHint="Aucun avis" /></div>);
}
