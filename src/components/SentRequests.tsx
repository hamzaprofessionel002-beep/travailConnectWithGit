/**
 * Phase 3 — « Mes demandes envoyées » (côté client).
 * Affiche pour chaque demande : nb pros notifiés, vus, répondus.
 * À monter dans /requests pour les utilisateurs en rôle client.
 */
import { useEffect, useState } from "react";
import { collection, getDocs, orderBy, query, where, limit as fbLimit } from "firebase/firestore";
import { getDb, isFirebaseConfigured } from "@/integrations/firebase/client";
import { CheckCheck, Eye, Send } from "lucide-react";

interface Row {
  id: string;
  category: string;
  city: string;
  description: string;
  createdAtMs: number;
  notified: number;
  viewed: number;
  answered: number;
}

export function SentRequests({ userId }: { userId: string }) {
  const [rows, setRows] = useState<Row[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!isFirebaseConfigured || !userId) { setLoading(false); return; }
    (async () => {
      try {
        const db = getDb();
        const reqSnap = await getDocs(query(
          collection(db, "requests"),
          where("userId", "==", userId),
          orderBy("createdAt", "desc"),
          fbLimit(20),
        ));
        const result: Row[] = [];
        for (const d of reqSnap.docs) {
          const data = d.data() as Record<string, unknown>;
          // Stats : compter les notifications liées
          let notified = 0, viewed = 0, answered = 0;
          try {
            const ns = await getDocs(query(
              collection(db, "notifications"),
              where("meta.requestId", "==", d.id),
            ));
            notified = ns.size;
            viewed = ns.docs.filter((n) => n.data().read === true).length;
            answered = ns.docs.filter((n) => Boolean((n.data().meta as Record<string, unknown> | undefined)?.answered)).length;
          } catch { /* meta query may need an index — silently degrade */ }
          result.push({
            id: d.id,
            category: String(data.category ?? ""),
            city: String(data.city ?? ""),
            description: String(data.description ?? ""),
            createdAtMs: (data.createdAt as { toMillis?: () => number } | undefined)?.toMillis?.() ?? Date.now(),
            notified, viewed, answered,
          });
        }
        setRows(result);
      } finally { setLoading(false); }
    })();
  }, [userId]);

  if (loading) return <div className="space-y-2">{[1,2,3].map(i => <div key={i} className="h-20 rounded-xl bg-muted animate-pulse" />)}</div>;
  if (rows.length === 0) return <p className="text-sm text-muted-foreground text-center py-8">Aucune demande envoyée.</p>;

  return (
    <div className="space-y-2">
      {rows.map((r) => (
        <div key={r.id} className="rounded-xl border border-border p-3 bg-card">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <p className="font-semibold text-sm">{r.category} <span className="text-muted-foreground font-normal">· {r.city}</span></p>
              <p className="text-xs text-muted-foreground line-clamp-1">{r.description}</p>
              <p className="text-[10px] text-muted-foreground mt-1">{new Date(r.createdAtMs).toLocaleString("fr-FR")}</p>
            </div>
            <div className="flex flex-col gap-1 text-[11px] shrink-0">
              <span className="inline-flex items-center gap-1"><Send className="h-3 w-3" /> {r.notified}</span>
              <span className="inline-flex items-center gap-1 text-sky-600"><Eye className="h-3 w-3" /> {r.viewed}</span>
              <span className="inline-flex items-center gap-1 text-emerald-600"><CheckCheck className="h-3 w-3" /> {r.answered}</span>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}