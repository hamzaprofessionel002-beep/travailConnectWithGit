import { createFileRoute } from "@tanstack/react-router";
import { useFirestoreCollection } from "@/components/admin/useFirestoreCollection";
import { DataTable, type Column } from "@/components/admin/DataTable";
import { Confirm } from "@/components/admin/Confirm";
import { deleteDoc, doc, updateDoc } from "firebase/firestore";
import { getDb } from "@/integrations/firebase/client";
import { useAuth } from "@/integrations/firebase/auth-context";
import { logAdminAction } from "@/lib/admin";
import { toast } from "sonner";
import { Trash2, Eye, EyeOff } from "lucide-react";

export const Route = createFileRoute("/admin/posts")({ component: AdminPosts });

interface PostRow { id: string; title?: string; authorName?: string; authorId?: string; category?: string; hidden?: boolean; mediaUrl?: string; createdAt?: { seconds: number } }

function AdminPosts() {
  const { rows, loading } = useFirestoreCollection<PostRow>("posts");
  const { user } = useAuth();

  async function toggleHidden(id: string, hidden: boolean) {
    await updateDoc(doc(getDb(), "posts", id), { hidden });
    if (user) await logAdminAction({ uid: user.uid, email: user.email }, hidden ? "post.hide" : "post.show", { type: "post", id });
    toast.success(hidden ? "Publication masquée" : "Publication visible");
  }
  async function remove(id: string) {
    await deleteDoc(doc(getDb(), "posts", id));
    if (user) await logAdminAction({ uid: user.uid, email: user.email }, "post.delete", { type: "post", id });
    toast.success("Supprimée");
  }

  const columns: Column<PostRow>[] = [
    { key: "p", header: "Publication", render: (r) => (
      <div className="flex items-center gap-2">
        {r.mediaUrl && <img src={r.mediaUrl} alt="" className="h-10 w-10 rounded-md object-cover" />}
        <div>
          <p className="font-medium line-clamp-1">{r.title ?? "(sans titre)"}</p>
          <p className="text-xs text-muted-foreground">par {r.authorName ?? "—"}</p>
        </div>
      </div>
    )},
    { key: "cat", header: "Catégorie", render: (r) => r.category ?? "—" },
    { key: "v", header: "Visible", render: (r) => r.hidden ? <span className="text-xs text-amber-600 font-semibold">Masqué</span> : <span className="text-xs text-emerald-600 font-semibold">Public</span> },
    { key: "actions", header: "Actions", render: (r) => (
      <div className="flex gap-1.5">
        <button onClick={() => toggleHidden(r.id, !r.hidden)} className="p-1.5 rounded-md bg-muted hover:bg-muted/70" title={r.hidden ? "Afficher" : "Masquer"}>
          {r.hidden ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
        </button>
        <Confirm message="Supprimer cette publication ?" onConfirm={() => remove(r.id)}>
          <button className="p-1.5 rounded-md bg-destructive/10 text-destructive"><Trash2 className="h-3.5 w-3.5" /></button>
        </Confirm>
      </div>
    )},
  ];

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-bold">Publications</h1>
        <p className="text-sm text-muted-foreground">{rows.length} publication(s)</p>
      </div>
      <DataTable rows={rows} columns={columns} loading={loading} searchKeys={["title", "authorName", "category"]} emptyHint="Aucune publication encore" />
    </div>
  );
}