import { createFileRoute } from "@tanstack/react-router";
import { useFirestoreCollection } from "@/components/admin/useFirestoreCollection";
import { DataTable, type Column } from "@/components/admin/DataTable";
import { Confirm } from "@/components/admin/Confirm";
import { addDoc, collection, deleteDoc, doc, serverTimestamp, updateDoc } from "firebase/firestore";
import { getDb } from "@/integrations/firebase/client";
import { useAuth } from "@/integrations/firebase/auth-context";
import { logAdminAction } from "@/lib/admin";
import { toast } from "sonner";
import { Plus, Trash2, Power } from "lucide-react";
import { useState } from "react";

export const Route = createFileRoute("/admin/promotions")({ component: AdminPromotions });

interface PromoRow { id: string; title?: string; subtitle?: string; image?: string; link?: string; type?: string; active?: boolean }

function AdminPromotions() {
  const { rows, loading } = useFirestoreCollection<PromoRow>("promotions");
  const { user } = useAuth();
  const [form, setForm] = useState({ title: "", subtitle: "", image: "", link: "", type: "banner" });

  async function create() {
    if (!form.title.trim()) return toast.error("Titre requis");
    await addDoc(collection(getDb(), "promotions"), { ...form, active: true, createdAt: serverTimestamp() });
    if (user) await logAdminAction({ uid: user.uid, email: user.email }, "promo.create");
    toast.success("Promotion créée");
    setForm({ title: "", subtitle: "", image: "", link: "", type: "banner" });
  }
  async function toggle(id: string, active: boolean) {
    await updateDoc(doc(getDb(), "promotions", id), { active });
    if (user) await logAdminAction({ uid: user.uid, email: user.email }, active ? "promo.enable" : "promo.disable", { type: "promo", id });
  }
  async function remove(id: string) {
    await deleteDoc(doc(getDb(), "promotions", id));
    if (user) await logAdminAction({ uid: user.uid, email: user.email }, "promo.delete", { type: "promo", id });
    toast.success("Supprimée");
  }

  const columns: Column<PromoRow>[] = [
    { key: "t", header: "Titre", render: (r) => (
      <div className="flex items-center gap-2">
        {r.image && <img src={r.image} alt="" className="h-9 w-14 rounded object-cover" />}
        <div>
          <p className="font-medium">{r.title}</p>
          <p className="text-xs text-muted-foreground line-clamp-1">{r.subtitle ?? ""}</p>
        </div>
      </div>
    )},
    { key: "type", header: "Type", render: (r) => <span className="text-xs px-2 py-0.5 rounded-full bg-muted">{r.type ?? "banner"}</span> },
    { key: "a", header: "Actif", render: (r) => <span className={`text-xs font-semibold ${r.active ? "text-emerald-600" : "text-muted-foreground"}`}>{r.active ? "Oui" : "Non"}</span> },
    { key: "act", header: "Actions", render: (r) => (
      <div className="flex gap-1.5">
        <button onClick={() => toggle(r.id, !r.active)} className="p-1.5 rounded-md bg-muted"><Power className="h-3.5 w-3.5" /></button>
        <Confirm message="Supprimer cette promotion ?" onConfirm={() => remove(r.id)}>
          <button className="p-1.5 rounded-md bg-destructive/10 text-destructive"><Trash2 className="h-3.5 w-3.5" /></button>
        </Confirm>
      </div>
    )},
  ];

  return (
    <div className="space-y-4">
      <div><h1 className="text-2xl font-bold">Promotions & Bannières</h1><p className="text-sm text-muted-foreground">Gérez les annonces sponsorisées</p></div>

      <div className="rounded-2xl border border-border bg-card p-4 space-y-3">
        <h3 className="text-sm font-bold flex items-center gap-2"><Plus className="h-4 w-4" /> Nouvelle promotion</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
          <input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="Titre *" className="h-9 px-3 rounded-lg border border-input bg-background text-sm" />
          <input value={form.subtitle} onChange={(e) => setForm({ ...form, subtitle: e.target.value })} placeholder="Sous-titre" className="h-9 px-3 rounded-lg border border-input bg-background text-sm" />
          <input value={form.image} onChange={(e) => setForm({ ...form, image: e.target.value })} placeholder="URL image" className="h-9 px-3 rounded-lg border border-input bg-background text-sm" />
          <input value={form.link} onChange={(e) => setForm({ ...form, link: e.target.value })} placeholder="Lien (optionnel)" className="h-9 px-3 rounded-lg border border-input bg-background text-sm" />
          <select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })} className="h-9 px-3 rounded-lg border border-input bg-background text-sm">
            <option value="banner">Bannière homepage</option>
            <option value="sponsored">Artisan sponsorisé</option>
            <option value="announcement">Annonce admin</option>
          </select>
          <button onClick={create} className="h-9 rounded-lg bg-primary text-primary-foreground text-sm font-semibold">Créer</button>
        </div>
      </div>

      <DataTable rows={rows} columns={columns} loading={loading} searchKeys={["title", "type"]} />
    </div>
  );
}