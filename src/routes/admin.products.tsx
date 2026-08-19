/**
 * Admin → Catalogue produits (Phase 1 Showroom — ajouter aujourdhui).
 * Permet à l'admin de lister, créer et supprimer les produits affichés sur
 * les fiches entreprises.
 */
import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Trash2, Plus, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { listAllProducts, createProduct, removeProduct, type Product } from "@/lib/products";
import { Confirm } from "@/components/admin/Confirm";
import { useAuth } from "@/integrations/firebase/auth-context";
import { logAdminAction } from "@/lib/admin";

export const Route = createFileRoute("/admin/products")({ component: AdminProductsPage });

function AdminProductsPage() {
  const { user } = useAuth();
  const [items, setItems] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState({ companyId: "", title: "", price: "", category: "" });
  const [creating, setCreating] = useState(false);

  async function reload() { setLoading(true); setItems(await listAllProducts()); setLoading(false); }
  useEffect(() => { reload(); }, []);

  async function add() {
    if (!form.companyId || !form.title || !form.price) { toast.error("companyId, titre et prix requis"); return; }
    setCreating(true);
    try {
      const id = await createProduct({
        companyId: form.companyId, title: form.title, price: Number(form.price),
        currency: "DT", category: form.category, photos: [], available: true,
      });
      if (user) await logAdminAction({ uid: user.uid, email: user.email }, "product.create", { type: "product", id });
      toast.success("Produit créé"); setForm({ companyId: "", title: "", price: "", category: "" }); reload();
    } catch (e) { toast.error((e as Error).message); } finally { setCreating(false); }
  }

  async function del(id: string) {
    try {
      await removeProduct(id);
      if (user) await logAdminAction({ uid: user.uid, email: user.email }, "product.delete", { type: "product", id });
      toast.success("Supprimé"); reload();
    } catch (e) { toast.error((e as Error).message); }
  }

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-bold">Catalogue produits</h1>
        <p className="text-sm text-muted-foreground">{items.length} produit(s) au total</p>
      </div>

      <div className="rounded-2xl border border-border bg-card p-4 space-y-2">
        <h2 className="text-sm font-semibold">Ajouter un produit</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
          <input value={form.companyId} onChange={(e) => setForm({ ...form, companyId: e.target.value })} placeholder="companyId" className="h-9 px-2 rounded-lg border border-input text-sm" />
          <input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="Titre" className="h-9 px-2 rounded-lg border border-input text-sm" />
          <input value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} placeholder="Prix (DT)" type="number" className="h-9 px-2 rounded-lg border border-input text-sm" />
          <input value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} placeholder="Catégorie" className="h-9 px-2 rounded-lg border border-input text-sm" />
        </div>
        <button onClick={add} disabled={creating} className="inline-flex items-center gap-1 h-9 px-3 rounded-lg bg-primary text-primary-foreground text-xs font-semibold">
          {creating ? <Loader2 className="h-3 w-3 animate-spin" /> : <Plus className="h-3 w-3" />} Ajouter
        </button>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-12"><Loader2 className="animate-spin text-muted-foreground" size={24} /></div>
      ) : (
        <div className="rounded-2xl border border-border bg-card divide-y divide-border">
          {items.length === 0 && <p className="p-6 text-sm text-muted-foreground text-center">Aucun produit</p>}
          {items.map((p) => (
            <div key={p.id} className="p-3 flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-secondary flex items-center justify-center text-lg">📦</div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold truncate">{p.title}</p>
                <p className="text-xs text-muted-foreground truncate">company: {p.companyId} · {p.price} {p.currency || "DT"} · {p.category || "—"}</p>
              </div>
              <Confirm message={`Supprimer ${p.title} ?`} onConfirm={() => del(p.id)}>
                <button className="p-1.5 rounded-md bg-destructive/10 text-destructive"><Trash2 className="h-3.5 w-3.5" /></button>
              </Confirm>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}