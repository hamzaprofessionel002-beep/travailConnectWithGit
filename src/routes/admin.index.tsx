import { createFileRoute } from "@tanstack/react-router";
import { useFirestoreCollection } from "@/components/admin/useFirestoreCollection";
import { StatCard } from "@/components/admin/StatCard";
import { Users, Hammer, Building2, Inbox, Flag, MessageSquare, FileText, Bell } from "lucide-react";
import {
  ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, PieChart, Pie, Cell, Legend,
} from "recharts";
import { useMemo } from "react";

export const Route = createFileRoute("/admin/")({
  component: AdminDashboard,
});

interface ProfileRow { role?: string; city?: string; category?: string; status?: string; createdAt?: { seconds: number } }
interface SimpleRow { status?: string; category?: string; city?: string; createdAt?: { seconds: number } }

function AdminDashboard() {
  const { rows: profiles, loading: lp } = useFirestoreCollection<ProfileRow>("profiles");
  const { rows: workers } = useFirestoreCollection<ProfileRow>("workers");
  const { rows: companies } = useFirestoreCollection<ProfileRow>("companies");
  const { rows: requests } = useFirestoreCollection<SimpleRow>("requests");
  const { rows: posts } = useFirestoreCollection<SimpleRow>("posts");
  const { rows: reports } = useFirestoreCollection<SimpleRow>("reports");
  const { rows: reviews } = useFirestoreCollection<SimpleRow>("reviews");
  const { rows: notifications } = useFirestoreCollection<SimpleRow>("notifications");

  const clientsCount = profiles.filter((p) => (p.role ?? "client") === "client").length;
  const workersActive = workers.length;
  const companiesActive = companies.length;

  // Last 7 days new accounts chart
  const last7 = useMemo(() => {
    const today = new Date(); today.setHours(0, 0, 0, 0);
    const buckets = Array.from({ length: 7 }, (_, i) => {
      const d = new Date(today); d.setDate(d.getDate() - (6 - i));
      return { day: d.toLocaleDateString("fr-FR", { weekday: "short" }), ts: d.getTime(), count: 0 };
    });
    profiles.forEach((p) => {
      const ts = p.createdAt?.seconds ? p.createdAt.seconds * 1000 : null;
      if (!ts) return;
      buckets.forEach((b, i) => {
        const next = i < 6 ? buckets[i + 1].ts : Number.MAX_SAFE_INTEGER;
        if (ts >= b.ts && ts < next) b.count += 1;
      });
    });
    return buckets;
  }, [profiles]);

  // Categories popularity (workers + companies)
  const categoriesData = useMemo(() => {
    const map = new Map<string, number>();
    [...workers, ...companies].forEach((p) => {
      const c = (p.category ?? "Autre").trim() || "Autre";
      map.set(c, (map.get(c) ?? 0) + 1);
    });
    return [...map.entries()].sort((a, b) => b[1] - a[1]).slice(0, 6).map(([name, value]) => ({ name, value }));
  }, [workers, companies]);

  // Cities popularity
  const citiesData = useMemo(() => {
    const map = new Map<string, number>();
    profiles.forEach((p) => {
      const c = (p.city ?? "—").trim() || "—";
      map.set(c, (map.get(c) ?? 0) + 1);
    });
    return [...map.entries()].sort((a, b) => b[1] - a[1]).slice(0, 5).map(([name, value]) => ({ name, value }));
  }, [profiles]);

  const COLORS = ["#1e2a52", "#3b82f6", "#10b981", "#f59e0b", "#ef4444", "#8b5cf6"];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Tableau de bord</h1>
        <p className="text-sm text-muted-foreground">Vue d'ensemble de la plateforme — données en temps réel.</p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <StatCard label="Utilisateurs" value={profiles.length} hint={`${clientsCount} clients`} icon={<Users className="h-4 w-4" />} />
        <StatCard label="Artisans actifs" value={workersActive} icon={<Hammer className="h-4 w-4" />} accent="bg-emerald-500/10 text-emerald-600" />
        <StatCard label="Entreprises" value={companiesActive} icon={<Building2 className="h-4 w-4" />} accent="bg-blue-500/10 text-blue-600" />
        <StatCard label="Demandes" value={requests.length} icon={<Inbox className="h-4 w-4" />} accent="bg-amber-500/10 text-amber-600" />
        <StatCard label="Publications" value={posts.length} icon={<FileText className="h-4 w-4" />} />
        <StatCard label="Signalements" value={reports.length} icon={<Flag className="h-4 w-4" />} accent="bg-red-500/10 text-red-600" />
        <StatCard label="Avis" value={reviews.length} icon={<MessageSquare className="h-4 w-4" />} />
        <StatCard label="Notifications" value={notifications.length} icon={<Bell className="h-4 w-4" />} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2 rounded-2xl border border-border bg-card p-4">
          <h3 className="text-sm font-bold mb-3">Nouveaux comptes (7 derniers jours)</h3>
          <div className="h-64">
            <ResponsiveContainer>
              <BarChart data={last7}>
                <XAxis dataKey="day" tick={{ fontSize: 11 }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                <Tooltip />
                <Bar dataKey="count" fill="#1e2a52" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
        <div className="rounded-2xl border border-border bg-card p-4">
          <h3 className="text-sm font-bold mb-3">Catégories populaires</h3>
          <div className="h-64">
            <ResponsiveContainer>
              <PieChart>
                <Pie data={categoriesData} dataKey="value" nameKey="name" innerRadius={40} outerRadius={80}>
                  {categoriesData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                </Pie>
                <Legend wrapperStyle={{ fontSize: 11 }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="rounded-2xl border border-border bg-card p-4">
        <h3 className="text-sm font-bold mb-3">Villes populaires</h3>
        {citiesData.length === 0 ? (
          <p className="text-sm text-muted-foreground">{lp ? "Chargement…" : "Aucune donnée"}</p>
        ) : (
          <div className="space-y-2">
            {citiesData.map((c) => {
              const max = Math.max(...citiesData.map((x) => x.value));
              const pct = (c.value / max) * 100;
              return (
                <div key={c.name} className="flex items-center gap-3">
                  <span className="w-24 text-xs font-medium truncate">{c.name}</span>
                  <div className="flex-1 h-2 rounded-full bg-muted overflow-hidden">
                    <div className="h-full bg-primary" style={{ width: `${pct}%` }} />
                  </div>
                  <span className="text-xs font-semibold w-8 text-right">{c.value}</span>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}