import { useMemo, useState, type ReactNode } from "react";
import { Search, Loader2, Inbox } from "lucide-react";

export interface Column<T> {
  key: string;
  header: string;
  render: (row: T) => ReactNode;
  width?: string;
}

export function DataTable<T extends { id: string }>({
  rows, columns, loading, searchKeys, filters, pageSize = 10, emptyHint,
}: {
  rows: T[];
  columns: Column<T>[];
  loading?: boolean;
  searchKeys?: (keyof T)[];
  filters?: ReactNode;
  pageSize?: number;
  emptyHint?: string;
}) {
  const [q, setQ] = useState("");
  const [page, setPage] = useState(1);

  const filtered = useMemo(() => {
    if (!q.trim() || !searchKeys?.length) return rows;
    const needle = q.trim().toLowerCase();
    return rows.filter((r) =>
      searchKeys.some((k) => String((r as Record<string, unknown>)[k as string] ?? "").toLowerCase().includes(needle)),
    );
  }, [rows, q, searchKeys]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const slice = filtered.slice((safePage - 1) * pageSize, safePage * pageSize);

  return (
    <div className="rounded-2xl border border-border bg-card overflow-hidden">
      <div className="p-3 flex flex-col md:flex-row gap-2 md:items-center justify-between border-b border-border">
        <div className="relative max-w-sm flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <input
            value={q}
            onChange={(e) => { setQ(e.target.value); setPage(1); }}
            placeholder="Rechercher…"
            className="w-full h-9 pl-9 pr-3 rounded-lg border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary/30"
          />
        </div>
        {filters && <div className="flex flex-wrap gap-2">{filters}</div>}
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-muted/50 text-xs uppercase text-muted-foreground">
            <tr>
              {columns.map((c) => (
                <th key={c.key} className="text-left font-semibold px-4 py-2.5" style={{ width: c.width }}>{c.header}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={columns.length} className="px-4 py-12 text-center"><Loader2 className="inline animate-spin text-primary" /></td></tr>
            ) : slice.length === 0 ? (
              <tr><td colSpan={columns.length} className="px-4 py-12 text-center"><Inbox className="inline h-6 w-6 text-muted-foreground mb-1" /><p className="text-sm text-muted-foreground">{emptyHint ?? "Aucun élément"}</p></td></tr>
            ) : (
              slice.map((row) => (
                <tr key={row.id} className="border-t border-border hover:bg-muted/30">
                  {columns.map((c) => (<td key={c.key} className="px-4 py-3 align-middle">{c.render(row)}</td>))}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {filtered.length > pageSize && (
        <div className="flex items-center justify-between px-4 py-3 border-t border-border text-xs">
          <span className="text-muted-foreground">{filtered.length} résultat(s)</span>
          <div className="flex items-center gap-2">
            <button onClick={() => setPage((p) => Math.max(1, p - 1))} disabled={safePage === 1} className="px-3 py-1 rounded-md border border-border disabled:opacity-40">Précédent</button>
            <span>{safePage} / {totalPages}</span>
            <button onClick={() => setPage((p) => Math.min(totalPages, p + 1))} disabled={safePage === totalPages} className="px-3 py-1 rounded-md border border-border disabled:opacity-40">Suivant</button>
          </div>
        </div>
      )}
    </div>
  );
}