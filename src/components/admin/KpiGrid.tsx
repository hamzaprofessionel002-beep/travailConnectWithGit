/**
 * Phase 4 — Grille KPI temps réel pour le dashboard admin.
 * Lit en parallèle le compte des collections principales.
 */
import { useEffect, useState } from "react";
import { collection, getCountFromServer, where, query } from "firebase/firestore";
import { Activity, Users, Hammer, Building2, Inbox, Bell } from "lucide-react";
import { getDb, isFirebaseConfigured } from "@/integrations/firebase/client";
import { StatCard } from "./StatCard";

interface Counts {
  users: number; workers: number; companies: number;
  requests: number; openRequests: number; notifications: number;
}

export function KpiGrid() {
  const [c, setC] = useState<Counts | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isFirebaseConfigured) { setError("Firebase non configuré"); return; }
    (async () => {
      try {
        const db = getDb();
        const [u, w, co, r, ro, n] = await Promise.all([
          getCountFromServer(collection(db, "profiles")),
          getCountFromServer(collection(db, "workers")),
          getCountFromServer(collection(db, "companies")),
          getCountFromServer(collection(db, "requests")),
          getCountFromServer(query(collection(db, "requests"), where("status", "==", "open"))),
          getCountFromServer(collection(db, "notifications")),
        ]);
        setC({
          users: u.data().count, workers: w.data().count, companies: co.data().count,
          requests: r.data().count, openRequests: ro.data().count, notifications: n.data().count,
        });
      } catch (e) { setError((e as Error).message); }
    })();
  }, []);

  if (error) return <p className="text-xs text-destructive">{error}</p>;
  if (!c) return <div className="grid grid-cols-2 md:grid-cols-3 gap-3">{Array.from({length:6}).map((_,i)=><div key={i} className="h-24 rounded-xl bg-muted animate-pulse"/>)}</div>;

  return (
    <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
      <StatCard label="Utilisateurs" value={c.users} icon={<Users className="h-4 w-4" />} />
      <StatCard label="Artisans" value={c.workers} icon={<Hammer className="h-4 w-4" />} />
      <StatCard label="Entreprises" value={c.companies} icon={<Building2 className="h-4 w-4" />} />
      <StatCard label="Demandes total" value={c.requests} icon={<Inbox className="h-4 w-4" />} />
      <StatCard label="Demandes ouvertes" value={c.openRequests} icon={<Activity className="h-4 w-4" />} />
      <StatCard label="Notifications" value={c.notifications} icon={<Bell className="h-4 w-4" />} />
    </div>
  );
}