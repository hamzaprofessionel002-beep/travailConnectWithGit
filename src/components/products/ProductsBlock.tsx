/**
 * ProductsBlock — affiche le catalogue produits d'une entreprise sur sa
 * fiche publique. Lecture seule, propose un bouton "Demander un échantillon".
 * (ajouter aujourdhui)
 */
import { useEffect, useState } from "react";
import { Package, Loader2, Send } from "lucide-react";
import { toast } from "sonner";
import { listProductsByCompany, bumpCompanyMetric, type Product } from "@/lib/products";
import { createNotification } from "@/integrations/firebase/notifications";
import { useAuth } from "@/integrations/firebase/auth-context";

export function ProductsBlock({ companyId, companyName }: { companyId: string; companyName: string }) {
  const { user, profile } = useAuth();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancel = false;
    listProductsByCompany(companyId).then((p) => { if (!cancel) { setProducts(p); setLoading(false); } });
    return () => { cancel = true; };
  }, [companyId]);

  async function requestSample(prod: Product) {
    try {
      await createNotification({
        userId: companyId,
        type: "request",
        icon: "🧪",
        title: "Demande d'échantillon",
        message: `${profile?.displayName || "Un client"} demande un échantillon de « ${prod.title} »`,
        link: "/pro",
        meta: { kind: "sample", productId: prod.id, fromUserId: user?.uid ?? null, fromName: profile?.displayName ?? null },
      });
      await bumpCompanyMetric(companyId, "samples");
      toast.success("Demande d'échantillon envoyée");
    } catch (e) { toast.error((e as Error).message); }
  }

  if (loading) return <div className="px-4 mt-4 flex items-center gap-2 text-sm text-muted-foreground"><Loader2 size={14} className="animate-spin" /> Chargement catalogue…</div>;
  if (products.length === 0) return null;

  return (
    <div className="px-4 mt-5">
      <h3 className="font-semibold text-sm mb-2 flex items-center gap-1.5"><Package size={14} /> Catalogue de {companyName}</h3>
      <div className="grid grid-cols-2 gap-2">
        {products.map((p) => (
          <div key={p.id} className="bg-card rounded-xl tc-shadow-card overflow-hidden">
            <div className="aspect-square bg-secondary">
              {p.photos?.[0] ? <img src={p.photos[0]} alt={p.title} loading="lazy" className="w-full h-full object-cover" /> : <div className="w-full h-full flex items-center justify-center text-3xl">📦</div>}
            </div>
            <div className="p-2">
              <p className="text-xs font-semibold line-clamp-1">{p.title}</p>
              <div className="flex items-center justify-between mt-1">
                <span className="text-xs font-bold text-primary">{p.price} {p.currency || "DT"}</span>
                {p.promo ? <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-destructive/15 text-destructive">-{p.promo}%</span> : null}
              </div>
              <button onClick={() => requestSample(p)} className="mt-1.5 w-full flex items-center justify-center gap-1 h-7 rounded-md bg-primary/10 text-primary text-[10px] font-semibold">
                <Send size={10} /> Échantillon
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}