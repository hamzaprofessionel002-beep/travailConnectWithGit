import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Briefcase, Trash2, CheckCircle, XCircle } from "lucide-react";
import { listTenders, removeTender, closeTender, type Tender } from "@/lib/tenders";
import { Confirm } from "@/components/admin/Confirm";

export const Route = createFileRoute("/admin/tenders")({ component: AdminTenders });

function AdminTenders() {
  const [rows, setRows] = useState<Tender[]>([]);
  const [loading, setLoading] = useState(true);
  async function reload() { setLoading(true); setRows(await listTenders()); setLoading(false); }
  useEffect(() => { reload(); }, []);

  return (
    <div className="space-y-4">
      <div><h1 className="text-2xl font-bold flex items-center gap-2"><Briefcase className="h-5 w-5" /> Appels d'offres</h1><p className="text-sm text-muted-foreground">Modération des appels d'offres et offres d'emploi B2B</p></div>
      <div className="rounded-2xl border border-border bg-card overflow-hidden">
        {loading ? <p className="p-4 text-sm text-muted-foreground">Chargement…</p> : rows.length === 0 ? <p className="p-4 text-sm text-muted-foreground">Aucun appel d'offres.</p> : (
          <table className="w-full text-sm">
            <thead className="bg-muted/40"><tr><th className="p-2 text-left">Titre</th><th className="p-2 text-left">Cat.</th><th className="p-2 text-left">Ville</th><th className="p-2 text-left">Budget</th><th className="p-2 text-left">Statut</th><th className="p-2 text-left">Offres</th><th className="p-2"></th></tr></thead>
            <tbody>{rows.map((t) => (
              <tr key={t.id} className="border-t border-border">
                <td className="p-2 font-medium">{t.title}</td>
                <td className="p-2">{t.category ?? "—"}</td>
                <td className="p-2">{t.city ?? "—"}</td>
                <td className="p-2">{t.budgetMin ?? "?"}–{t.budgetMax ?? "?"} DT</td>
                <td className="p-2"><span className={`text-xs font-semibold ${t.status === "open" ? "text-emerald-600" : "text-muted-foreground"}`}>{t.status ?? "open"}</span></td>
                <td className="p-2">{t.bidsCount ?? 0}</td>
                <td className="p-2 text-right flex gap-1.5 justify-end">
                  {t.status === "open" && (
                    <button onClick={async () => { await closeTender(t.id); toast.success("Fermé"); reload(); }} className="p-1.5 rounded-md bg-amber-500/15 text-amber-700"><XCircle className="h-3.5 w-3.5" /></button>
                  )}
                  <Confirm message={`Supprimer "${t.title}" ?`} onConfirm={async () => { await removeTender(t.id); reload(); }}>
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