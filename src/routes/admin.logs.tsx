import { createFileRoute } from "@tanstack/react-router";
import { useFirestoreCollection } from "@/components/admin/useFirestoreCollection";
import { DataTable, type Column } from "@/components/admin/DataTable";

export const Route = createFileRoute("/admin/logs")({ component: Page });
interface Row { id: string; actorEmail?: string; action?: string; target?: { type?: string; id?: string } | null; meta?: Record<string, unknown> | null; createdAt?: { seconds: number } }

function Page() {
  const { rows, loading } = useFirestoreCollection<Row>("admin_logs");
  const sorted = [...rows].sort((a, b) => (b.createdAt?.seconds ?? 0) - (a.createdAt?.seconds ?? 0));
  const cols: Column<Row>[] = [
    { key: "t", header: "Date", render: (r) => r.createdAt?.seconds ? new Date(r.createdAt.seconds * 1000).toLocaleString("fr-FR") : "—" },
    { key: "u", header: "Admin", render: (r) => r.actorEmail ?? "—" },
    { key: "a", header: "Action", render: (r) => <code className="text-xs px-1.5 py-0.5 rounded bg-muted">{r.action ?? "—"}</code> },
    { key: "tg", header: "Cible", render: (r) => r.target ? `${r.target.type ?? ""}/${r.target.id ?? ""}` : "—" },
    { key: "m", header: "Détails", render: (r) => <span className="text-xs text-muted-foreground">{r.meta ? JSON.stringify(r.meta) : ""}</span> },
  ];
  return (<div className="space-y-4"><div><h1 className="text-2xl font-bold">Logs sécurité</h1><p className="text-sm text-muted-foreground">Historique des actions admin</p></div><DataTable rows={sorted} columns={cols} loading={loading} searchKeys={["actorEmail","action"]} pageSize={20} emptyHint="Aucun log" /></div>);
}
