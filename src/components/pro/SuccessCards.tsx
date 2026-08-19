/**
 * Cartes du Artisan Success Center :
 * ProgressCard, ProfileHealthCard, VisibilityCard, RankingCard,
 * OpportunitiesCard, SmartMissionsCard, BadgesCard, PortfolioCard,
 * StreakCard, ReferralCard, BoostShopCard.
 */
import { Link } from "@tanstack/react-router";
import {
  CheckCircle2, Circle, Heart, Eye, Trophy, Rocket, ShieldCheck, Zap, Star, Award, Sparkles,
  Image as ImageIcon, Flame, Users, Store, ChevronRight,
} from "lucide-react";
import type { AuthProfile } from "@/integrations/firebase/auth-context";
import { computeIda, visibilityFromIda, type VisibilityRank } from "@/lib/ida";

interface Common { profile?: Partial<AuthProfile> | null; score: number }

export function ProgressCard({ profile, score }: Common) {
  const checks = [
    { ok: !!profile?.avatar, label: "Photo de profil" },
    { ok: (profile?.bio?.length ?? 0) > 20, label: "Bio détaillée (20+ caractères)" },
    { ok: (profile?.portfolio?.length ?? 0) >= 3, label: "3 photos de réalisations" },
    { ok: (profile?.skills?.length ?? 0) > 0, label: "Compétences ajoutées" },
    { ok: !!profile?.phone, label: "Téléphone vérifié" },
  ];
  const done = checks.filter((c) => c.ok).length;
  const pct = Math.round((done / checks.length) * 100);
  const remaining = checks.filter((c) => !c.ok).slice(0, 3);

  return (
    <Card title="📈 Votre activité progresse" subtitle={`Profil complété à ${pct}%`}>
      <Bar value={pct} />
      {remaining.length > 0 && (
        <ul className="mt-3 space-y-1.5">
          {remaining.map((c) => (
            <li key={c.label} className="flex items-center gap-2 text-xs text-muted-foreground">
              <Circle size={12} /> {c.label}
            </li>
          ))}
        </ul>
      )}
      <div className="mt-3 inline-flex items-center gap-1.5 px-2 py-1 rounded-md bg-emerald-500/10 text-emerald-600 text-[11px] font-bold">
        <Rocket size={12} /> +{Math.max(5, Math.round((100 - score) / 4))}% visibilité possible
      </div>
    </Card>
  );
}

export function ProfileHealthCard({ profile, score }: Common) {
  const items = [
    { ok: (profile?.bio?.length ?? 0) > 20, label: "Ajouter une description" },
    { ok: (profile?.portfolio?.length ?? 0) > 0, label: "Ajouter des réalisations" },
    { ok: !!profile?.phone, label: "Vérifier téléphone" },
    { ok: !!profile?.avatar, label: "Ajouter photo professionnelle" },
  ];
  const done = items.filter((i) => i.ok).length;
  const pct = Math.round((done / items.length) * 100);

  return (
    <Card title="❤️ Santé du profil" subtitle={`Score ${pct}%`}>
      <Bar value={pct} color="bg-rose-500" />
      <ul className="mt-3 space-y-1.5">
        {items.map((i) => (
          <li key={i.label} className="flex items-center gap-2 text-xs">
            {i.ok ? (
              <CheckCircle2 size={14} className="text-emerald-500" />
            ) : (
              <Circle size={14} className="text-muted-foreground" />
            )}
            <span className={i.ok ? "line-through text-muted-foreground" : ""}>{i.label}</span>
          </li>
        ))}
      </ul>
      <p className="text-[11px] text-muted-foreground mt-3">
        🎁 Récompense : <span className="font-semibold text-foreground">+25% visibilité locale</span>
      </p>
    </Card>
  );
}

export function VisibilityCard({ score }: { score: number }) {
  const v = visibilityFromIda(score);
  const rows: { label: string; rank: VisibilityRank }[] = [
    { label: "Ville", rank: v.city },
    { label: "Gouvernorat", rank: v.governorate },
    { label: "Tunisie", rank: v.country },
    { label: "International", rank: v.international },
  ];
  return (
    <Card title="👁 Visibilité" subtitle="Où votre profil apparaît dans les résultats">
      <ul className="space-y-2">
        {rows.map((r) => (
          <li key={r.label} className="flex items-center justify-between">
            <span className="text-xs font-medium">{r.label}</span>
            <RankPill rank={r.rank} />
          </li>
        ))}
      </ul>
    </Card>
  );
}

function RankPill({ rank }: { rank: VisibilityRank }) {
  const color =
    rank === "Excellente" ? "bg-emerald-500/15 text-emerald-600"
    : rank === "Forte" ? "bg-sky-500/15 text-sky-600"
    : rank === "Bonne" ? "bg-amber-500/15 text-amber-600"
    : rank === "Moyenne" ? "bg-orange-500/15 text-orange-600"
    : "bg-muted text-muted-foreground";
  return <span className={`text-[11px] font-bold px-2 py-0.5 rounded-full ${color}`}>{rank}</span>;
}

export function RankingCard({ position = 18, total = 124, category = "artisans", target = 10 }: { position?: number; total?: number; category?: string; target?: number }) {
  const pct = Math.max(0, Math.min(100, Math.round(((total - position) / total) * 100)));
  return (
    <Card title="🏅 Classement local" subtitle={`${position}ᵉ sur ${total} ${category} dans votre ville`}>
      <Bar value={pct} color="bg-gradient-to-r from-amber-500 to-yellow-400" />
      <p className="text-xs text-muted-foreground mt-2">
        🎯 Objectif : Top {target} — encore {Math.max(0, position - target)} places à gagner.
      </p>
    </Card>
  );
}

export function OpportunitiesCard({ todayByCategory = {}, weekStats }: {
  todayByCategory?: Record<string, number>;
  weekStats?: { requestsReceived: number; requestsViewed: number; newContacts: number };
}) {
  const entries = Object.entries(todayByCategory);
  return (
    <Card title="📊 Opportunités disponibles" subtitle="Demandes réelles en cours">
      <div>
        <p className="text-[11px] font-semibold uppercase text-muted-foreground mb-1.5">Aujourd'hui</p>
        {entries.length === 0 ? (
          <p className="text-xs text-muted-foreground">Aucune demande pour le moment.</p>
        ) : (
          <ul className="space-y-1">
            {entries.map(([cat, n]) => (
              <li key={cat} className="flex items-center justify-between text-xs">
                <span>{cat}</span>
                <span className="font-bold">{n} demande{n > 1 ? "s" : ""}</span>
              </li>
            ))}
          </ul>
        )}
      </div>
      {weekStats && (
        <div className="mt-3 pt-3 border-t border-border grid grid-cols-3 gap-2 text-center">
          <Stat label="Reçues" value={weekStats.requestsReceived} />
          <Stat label="Consultées" value={weekStats.requestsViewed} />
          <Stat label="Contacts" value={weekStats.newContacts} />
        </div>
      )}
    </Card>
  );
}

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <div>
      <p className="text-lg font-bold">{value}</p>
      <p className="text-[10px] text-muted-foreground">{label}</p>
    </div>
  );
}

export function SmartMissionsCard({ profile }: { profile?: Partial<AuthProfile> | null }) {
  const missions = [
    { ok: (profile?.portfolio?.length ?? 0) >= 3, label: "Ajouter 3 photos", reward: "+5% visibilité locale", icon: ImageIcon },
    { ok: (profile?.portfolio?.length ?? 0) >= 6, label: "Ajouter une réalisation", reward: "Progression badge Expert", icon: Award },
    { ok: false, label: "Répondre à 5 demandes", reward: "Priorité 24h", icon: Zap },
    { ok: (profile?.bio?.length ?? 0) > 20 && !!profile?.avatar && (profile?.skills?.length ?? 0) > 0, label: "Compléter votre profil", reward: "Boost visibilité", icon: Sparkles },
  ];
  return (
    <Card title="🎯 Missions intelligentes" subtitle="Récompenses en visibilité, pas seulement en crédits">
      <ul className="space-y-2">
        {missions.map((m) => {
          const Icon = m.icon;
          return (
            <li key={m.label} className="flex items-center gap-3 p-2 rounded-lg bg-secondary/50">
              <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${m.ok ? "bg-emerald-500/20 text-emerald-600" : "bg-primary/10 text-primary"}`}>
                <Icon size={16} />
              </div>
              <div className="flex-1 min-w-0">
                <p className={`text-xs font-semibold ${m.ok ? "line-through text-muted-foreground" : ""}`}>{m.label}</p>
                <p className="text-[10px] text-muted-foreground">🎁 {m.reward}</p>
              </div>
              {m.ok && <CheckCircle2 size={16} className="text-emerald-500" />}
            </li>
          );
        })}
      </ul>
    </Card>
  );
}

export function BadgesCard({ verified, score }: { verified?: boolean; score: number }) {
  const badges = [
    { icon: ShieldCheck, label: "Vérifié", unlocked: !!verified, rarity: "Confiance certifiée" },
    { icon: Zap, label: "Réactif", unlocked: score >= 40, rarity: "Top 30% des artisans" },
    { icon: Star, label: "Recommandé", unlocked: score >= 55, rarity: "Top 15% des artisans" },
    { icon: Trophy, label: "Top Artisan", unlocked: score >= 70, rarity: "Top 8% des artisans" },
    { icon: Sparkles, label: "Elite", unlocked: score >= 85, rarity: "Seulement 3% des artisans" },
    { icon: Award, label: "Légende", unlocked: score >= 95, rarity: "Moins de 1% des artisans" },
  ];
  return (
    <Card title="🎖 Badges" subtitle="Mérités, jamais achetés">
      <div className="grid grid-cols-3 gap-2">
        {badges.map((b) => {
          const Icon = b.icon;
          return (
            <div
              key={b.label}
              className={`p-2.5 rounded-xl text-center ${b.unlocked ? "bg-primary/10 border border-primary/30" : "bg-secondary/40 opacity-60"}`}
            >
              <Icon size={22} className={`mx-auto ${b.unlocked ? "text-primary" : "text-muted-foreground"}`} />
              <p className="text-[11px] font-bold mt-1">{b.label}</p>
              <p className="text-[9px] text-muted-foreground leading-tight mt-0.5">{b.rarity}</p>
            </div>
          );
        })}
      </div>
    </Card>
  );
}

export function PortfolioCard({ profile }: { profile?: Partial<AuthProfile> | null }) {
  const items = profile?.portfolio ?? [];
  return (
    <Card
      title="📸 Réalisations"
      subtitle={items.length > 0 ? `${items.length} média(s)` : "Mettez en avant votre travail"}
      action={<Link to="/profile/edit" className="text-xs font-semibold text-primary">Ajouter →</Link>}
    >
      {items.length > 0 ? (
        <div className="grid grid-cols-3 gap-2">
          {items.slice(0, 6).map((url) => {
            const isVideo = /\.(mp4|webm|mov|m4v)(\?|$)/i.test(url);
            return (
              <div key={url} className="aspect-square rounded-lg overflow-hidden bg-secondary">
                {isVideo ? (
                  <video src={url} className="w-full h-full object-cover" muted playsInline />
                ) : (
                  <img src={url} alt="" className="w-full h-full object-cover" />
                )}
              </div>
            );
          })}
        </div>
      ) : (
        <p className="text-xs text-muted-foreground text-center py-3">
          Photos avant/après, vidéos de chantier, descriptions et dates renforcent fortement votre classement.
        </p>
      )}
    </Card>
  );
}

export function StreakCard() {
  const days = [1, 2, 3, 7, 30];
  return (
    <Card title="🔥 Série de connexion" subtitle="Récompenses progressives">
      <div className="flex items-center gap-2">
        {days.map((d, i) => (
          <div key={d} className={`flex-1 p-2 rounded-lg text-center ${i === 0 ? "bg-orange-500/15 text-orange-600" : "bg-secondary text-muted-foreground"}`}>
            <Flame size={14} className="mx-auto" />
            <p className="text-[10px] font-bold mt-0.5">J{d}</p>
          </div>
        ))}
      </div>
      <p className="text-[11px] text-muted-foreground mt-3">
        Connectez-vous chaque jour pour débloquer crédits, boosts et priorité temporaire.
      </p>
    </Card>
  );
}

export function ReferralCard() {
  return (
    <Card title="🤝 Parrainage" subtitle="Invitez et boostez votre activité">
      <div className="grid grid-cols-2 gap-2">
        <div className="p-3 rounded-xl bg-secondary/50">
          <Users size={18} className="text-primary" />
          <p className="text-xs font-bold mt-1">Inviter un artisan</p>
          <p className="text-[10px] text-muted-foreground">Crédits + visibilité temporaire</p>
        </div>
        <div className="p-3 rounded-xl bg-secondary/50">
          <Heart size={18} className="text-rose-500" />
          <p className="text-xs font-bold mt-1">Inviter un client</p>
          <p className="text-[10px] text-muted-foreground">Priorité locale + crédits</p>
        </div>
      </div>
    </Card>
  );
}

export function BoostShopCard() {
  const groups = [
    { title: "🚀 Visibilité", items: ["Top local 24h", "Top local 7 jours", "Mise en avant métier", "Mise en avant ville"] },
    { title: "🌍 Expansion", items: ["Gouvernorat", "Tunisie entière", "Maghreb", "International"] },
    { title: "🎯 Promotion", items: ["Boost temporaire", "Apparition prioritaire", "Mise en avant spéciale"] },
  ];
  return (
    <Card
      title="🛒 Boutique des avantages"
      subtitle="Développez votre portée locale, régionale ou internationale"
      action={<Link to="/pro" className="text-xs font-semibold text-primary">Voir →</Link>}
    >
      <div className="space-y-3">
        {groups.map((g) => (
          <div key={g.title}>
            <p className="text-[11px] font-bold mb-1">{g.title}</p>
            <div className="flex gap-1.5 flex-wrap">
              {g.items.map((it) => (
                <span key={it} className="text-[10px] px-2 py-0.5 rounded-full bg-secondary text-muted-foreground">{it}</span>
              ))}
            </div>
          </div>
        ))}
      </div>
    </Card>
  );
}

/* ───── primitives ───── */

function Card({ title, subtitle, action, children }: { title: string; subtitle?: string; action?: React.ReactNode; children: React.ReactNode }) {
  return (
    <section className="bg-card rounded-2xl tc-shadow-card p-4">
      <header className="flex items-start justify-between gap-2 mb-3">
        <div className="min-w-0">
          <h3 className="text-sm font-bold">{title}</h3>
          {subtitle && <p className="text-[11px] text-muted-foreground mt-0.5">{subtitle}</p>}
        </div>
        {action}
      </header>
      {children}
    </section>
  );
}

function Bar({ value, color = "bg-gradient-brand" }: { value: number; color?: string }) {
  return (
    <div className="h-2 bg-secondary rounded-full overflow-hidden">
      <div className={`h-full ${color} transition-all duration-700`} style={{ width: `${Math.max(0, Math.min(100, value))}%` }} />
    </div>
  );
}

// re-export so callers can compute IDA in one place if needed
export { computeIda };
