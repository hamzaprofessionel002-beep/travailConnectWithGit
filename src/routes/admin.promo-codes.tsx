import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Plus, Trash2, Ticket } from "lucide-react";
import { listPromoCodes, createPromoCode, removePromoCode, type PromoCode } from "@/lib/promotions";
import { Confirm } from "@/components/admin/Confirm";

export const Route = createFileRoute("/admin/promo-codes")({ component: AdminPromoCodes });

function AdminPromoCodes() {
  const [rows, setRows] = useState<PromoCode[]>([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState({ code: "", type: "percent" as "percent" | "flat", value: 10, maxUses: 100, validUntil: "" });

  async function reload() { setLoading(true); setRows(await listPromoCodes()); setLoading(false); }
  useEffect(() => { reload(); }, []);

  async function create() {
    if (!form.code.trim()) return toast.error("Code requis");
    try {
      await createPromoCode({
        code: form.code.toUpperCase(), type: form.type, value: Number(form.value),
        maxUses: form.maxUses ? Number(form.maxUses) : undefined,
        validUntilMs: form.validUntil ? new Date(form.validUntil).getTime() : undefined,
      });
      toast.success("Code créé"); setForm({ code: "", type: "percent", value: 10, maxUses: 100, validUntil: "" }); reload();
    } catch (e) { toast.error((e as Error).message); }
  }

  return (
    <div className="space-y-4">
      <div><h1 className="text-2xl font-bold flex items-center gap-2"><Ticket className="h-5 w-5" /> Codes promo</h1><p className="text-sm text-muted-foreground">Réductions appliquées sur devis et commandes</p></div>
      <div className="rounded-2xl border border-border bg-card p-4 space-y-3">
        <h3 className="text-sm font-bold flex items-center gap-2"><Plus className="h-4 w-4" /> Nouveau code</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
          <input value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value })} placeholder="CODE *" className="h-9 px-3 rounded-lg border border-input bg-background text-sm" />
          <select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value as "percent" | "flat" })} className="h-9 px-3 rounded-lg border border-input bg-background text-sm">
            <option value="percent">% remise</option><option value="flat">Montant fixe (DT)</option>
          </select>
          <input type="number" value={form.value} onChange={(e) => setForm({ ...form, value: +e.target.value })} placeholder="Valeur" className="h-9 px-3 rounded-lg border border-input bg-background text-sm" />
          <input type="number" value={form.maxUses} onChange={(e) => setForm({ ...form, maxUses: +e.target.value })} placeholder="Max usages" className="h-9 px-3 rounded-lg border border-input bg-background text-sm" />
          <input type="date" value={form.validUntil} onChange={(e) => setForm({ ...form, validUntil: e.target.value })} className="h-9 px-3 rounded-lg border border-input bg-background text-sm" />
          <button onClick={create} className="h-9 rounded-lg bg-primary text-primary-foreground text-sm font-semibold">Créer</button>
        </div>
      </div>
      <div className="rounded-2xl border border-border bg-card overflow-hidden">
        {loading ? <p className="p-4 text-sm text-muted-foreground">Chargement…</p> : rows.length === 0 ? <p className="p-4 text-sm text-muted-foreground">Aucun code.</p> : (
          <table className="w-full text-sm">
            <thead className="bg-muted/40"><tr><th className="p-2 text-left">Code</th><th className="p-2 text-left">Type</th><th className="p-2 text-left">Valeur</th><th className="p-2 text-left">Usages</th><th className="p-2"></th></tr></thead>
            <tbody>{rows.map((r) => (
              <tr key={r.id} className="border-t border-border">
                <td className="p-2 font-mono font-bold">{r.code}</td>
                <td className="p-2">{r.type}</td>
                <td className="p-2">{r.value}{r.type === "percent" ? "%" : " DT"}</td>
                <td className="p-2">{r.uses ?? 0}{r.maxUses ? ` / ${r.maxUses}` : ""}</td>
                <td className="p-2 text-right">
                  <Confirm message={`Supprimer ${r.code} ?`} onConfirm={async () => { await removePromoCode(r.id); reload(); }}>
                    <button className="p-1.5 rounded-md bg-destructive/10 text-destructive"><Trash2 className="h-3.5 w-3.5" /></button>
                  </Confirm>
                </td>
              </tr>
            ))}</tbody>
          </table>
        )}
      </div>
    </div>
  );
}