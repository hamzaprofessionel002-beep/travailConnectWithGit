import { createFileRoute, Link } from "@tanstack/react-router";
import { useState, useMemo, useEffect } from "react";
import { Bell, MapPin, ChevronRight, BadgeCheck, Star, Clock, Sparkles } from "lucide-react";
import { useAppStore } from "@/store/useAppStore";
import { workers, categoryList } from "@/data/workers";
import { companies } from "@/data/companies";
import { RequestModal } from "@/components/RequestModal";
import { LocationSelector, getSelectedLocation } from "@/components/LocationSelector";
import { useT } from "@/i18n/useT";
import { useGeolocation } from "@/hooks/useGeolocation";
import { useAuth } from "@/integrations/firebase/auth-context";
import { AuthLanding } from "@/components/auth/AuthLanding";
import { useGuestMode, setGuestMode } from "@/lib/guestMode";
import { useRequireAuth } from "@/hooks/useRequireAuth";
import { SmartSearchBar } from "@/components/home/SmartSearchBar";
import { AdvancedFilters, defaultFilters, type Filters } from "@/components/home/AdvancedFilters";
import { CountUp } from "@/components/home/CountUp";
import { CoachTour } from "@/components/coach/CoachTour";
import { FeatureHint } from "@/components/coach/FeatureHint";
import { useLocale } from "@/i18n/useT";


// Catégorie -> libellé "métier/profession" localisé
const CATEGORY_I18N: Record<string, { fr: string; ar: string; ar_tn: string; en: string }> = {
  "Peinture":      { fr: "Peintre",       ar: "دهّان",    ar_tn: "دهّان",      en: "Painter" },
  "Plomberie":     { fr: "Plombier",      ar: "سبّاك",    ar_tn: "سبّاك",      en: "Plumber" },
  "Électricité":   { fr: "Électricien",   ar: "كهربائي",  ar_tn: "كهربجي",     en: "Electrician" },
  "Climatisation": { fr: "Climaticien",   ar: "فني تكييف",ar_tn: "كليماتجي",   en: "AC Tech" },
  "Construction":  { fr: "Maçon",         ar: "بنّاء",    ar_tn: "بنّاي",      en: "Mason" },
  "Menuiserie":    { fr: "Menuisier",     ar: "نجّار",    ar_tn: "نجّار",      en: "Carpenter" },
  "Carrelage":     { fr: "Carreleur",     ar: "مبلّط",    ar_tn: "فرّاش",      en: "Tiler" },
  "Jardinage":     { fr: "Jardinier",     ar: "بستاني",   ar_tn: "جنّاني",     en: "Gardener" },
};
function tCategory(name: string, locale: string): string {
  const row = CATEGORY_I18N[name];
  if (!row) return name;
  return (row as Record<string, string>)[locale] ?? row.fr;
}


export const Route = createFileRoute("/")({
  component: HomePage,
  head: () => ({
    meta: [
      { title: "Travail Connect — Trouvez un artisan de confiance en Tunisie" },
      { name: "description", content: "Plateforme rapide et fiable pour trouver artisans, professionnels et entreprises vérifiés près de chez vous." },
      { property: "og:title", content: "Travail Connect" },
      { property: "og:description", content: "Trouvez un professionnel de confiance en quelques secondes." },
    ],
  }),
});

function HomePage() {
  const { ready, user } = useAuth();
  const guest = useGuestMode();
  if (ready && !user && !guest) return <AuthLanding />;
  return <HomeContent />;
}

// Suggestions populaires : dérivées des catégories, localisées dans la langue de l'utilisateur.
function buildPopularSuggestions(locale: string): string[] {
  return categoryList.slice(0, 8).map((c) => tCategory(c.name, locale));
}


function HomeContent() {
  const { searchQuery, setSearchQuery, notifications, showLocation } = useAppStore();
  const t = useT();
  const locale = useLocale();
  const { user } = useAuth();
  const guestRaw = useGuestMode();
  const guest = guestRaw && !user;
  const requireAuth = useRequireAuth();
  const [requestOpen, setRequestOpen] = useState(false);
  const [locationOpen, setLocationOpen] = useState(false);
  const [selectedCity, setSelectedCity] = useState<string | null>(() => getSelectedLocation());
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [filters, setFilters] = useState<Filters>(defaultFilters);
  const popularSuggestions = useMemo(() => buildPopularSuggestions(locale), [locale]);
  const unreadCount = notifications.filter((n) => !n.read).length;
  const geo = useGeolocation(t("home.location"));

  const locationLabel = selectedCity
    ? selectedCity
    : !showLocation
      ? t("home.location")
      : geo.loading
        ? t("home.detecting")
        : (geo.city ?? t("home.location"));

  const q = (searchQuery ?? "").toLowerCase().trim();

  const filtered = useMemo(() => {
    let list = workers;
    if (selectedCategory) list = list.filter((w) => w.category === selectedCategory);
    if (q) {
      list = list.filter(
        (w) =>
          w.name.toLowerCase().includes(q) ||
          w.profession.toLowerCase().includes(q) ||
          w.category.toLowerCase().includes(q),
      );
    }
    if (filters.verified) list = list.filter((w) => w.verified);
    if (filters.available) list = list.filter((w) => w.available);
    if (filters.nearby && selectedCity) list = list.filter((w) => w.city === selectedCity);
    if (filters.minRating > 0) list = list.filter((w) => w.rating >= filters.minRating);
    if (filters.topRated) list = [...list].sort((a, b) => b.rating - a.rating);
    return list;
  }, [q, filters, selectedCity, selectedCategory]);

  // Bloc 3 — Disponible maintenant
  const availableNow = useMemo(
    () => filtered.filter((w) => w.available).slice(0, 4),
    [filtered],
  );

  // Bloc 4 — Recommandés près de chez vous
  const recommended = useMemo(
    () =>
      [...filtered]
        .filter((w) => w.verified && w.rating >= 4.2)
        .sort((a, b) => b.rating * b.reviewsCount - a.rating * a.reviewsCount)
        .slice(0, 4),
    [filtered],
  );

  // Bloc 5 — Nouvelles demandes (mock activité)
  const allRecentRequests = [
    { id: 1, need: "Besoin d'un peintre", category: "Peinture", city: "Tunis", ago: "il y a 4 min" },
    { id: 2, need: "Besoin d'un plombier", category: "Plomberie", city: "Sousse", ago: "il y a 12 min" },
    { id: 3, need: "Besoin d'un carreleur", category: "Carrelage", city: "Sfax", ago: "il y a 23 min" },
    { id: 4, need: "Besoin d'un électricien", category: "Électricité", city: "Ariana", ago: "il y a 38 min" },
    { id: 5, need: "Besoin d'un climaticien", category: "Climatisation", city: "Tunis", ago: "il y a 45 min" },
    { id: 6, need: "Besoin d'un menuisier", category: "Menuiserie", city: "Nabeul", ago: "il y a 1 h" },
    { id: 7, need: "Besoin d'un maçon", category: "Construction", city: "Bizerte", ago: "il y a 1 h" },
    { id: 8, need: "Besoin d'un jardinier", category: "Jardinage", city: "La Marsa", ago: "il y a 2 h" },
  ];
  const recentRequests = (selectedCategory
    ? allRecentRequests.filter((r) => r.category === selectedCategory)
    : allRecentRequests
  ).slice(0, 4);

  // Bloc 6 — Professionnels vérifiés (tabs 4x4)
  const verifiedPros = useMemo(() => {
    const verified = filtered.filter((w) => w.verified);
    const fillers = filtered.filter((w) => !w.verified).sort((a, b) => b.rating - a.rating);
    return [...verified, ...fillers].slice(0, 12);
  }, [filtered]);
  const [verifiedPage, setVerifiedPage] = useState(0);
  const verifiedPages = Math.max(1, Math.ceil(verifiedPros.length / 4));
  const verifiedSlice = verifiedPros.slice(verifiedPage * 4, verifiedPage * 4 + 4);


  // Bloc 7 — Entreprises recommandées (filtré par catégorie sélectionnée)
  const recommendedCompanies = useMemo(
    () =>
      companies
        .filter((c) => c.verified && (!selectedCategory || c.category === selectedCategory))
        .slice(0, 4),
    [selectedCategory],
  );

  // Bloc 8 — Un seul professionnel sponsorisé
  const sponsored = useMemo(() => {
    const pool = selectedCategory ? workers.filter((w) => w.category === selectedCategory) : workers;
    return pool.find((w) => w.verified && w.available) ?? pool[0] ?? workers[0];
  }, [selectedCategory]);

  // Bloc 10 — Avis récents (mock)
  const reviews = [
    { id: 1, name: "Sonia M.", rating: 5, text: "Travail rapide et propre, je recommande." },
    { id: 2, name: "Karim B.", rating: 5, text: "Très professionnel, à l'heure et soigné." },
    { id: 3, name: "Leila T.", rating: 4, text: "Bonne communication et prix raisonnable." },
  ];

  return (
    <div className="pb-24 min-h-screen bg-gradient-to-b from-primary/[0.06] via-background to-background">
      {/* Header minimal */}
      <header className="sticky top-0 z-40 bg-background/85 backdrop-blur border-b border-primary/10">
        <div className="flex items-center justify-between px-4 pe-14 py-3 max-w-2xl mx-auto">
          <Link to="/profile" className="flex items-center gap-2">
            <div className="w-9 h-9 rounded-xl bg-primary flex items-center justify-center">
              <span className="text-primary-foreground font-bold text-sm">TC</span>
            </div>
            <span className="font-semibold text-sm tracking-tight">Travail Connect</span>
          </Link>
          <div className="flex items-center gap-1">
            <div className="flex items-center gap-0.5">
              <button
                onClick={() => setLocationOpen(true)}
                className="flex items-center gap-1 text-xs text-muted-foreground max-w-[140px] truncate hover:text-foreground transition-colors px-2 py-1.5 rounded-lg hover:bg-muted"
              >
                <MapPin size={13} className="shrink-0" />
                <span className="truncate">{locationLabel}</span>
              </button>
              <FeatureHint
                id="home.location"
                label="📍 Localisation intelligente"
                description="Détecte automatiquement votre ville pour afficher les pros à proximité. Vous pouvez la changer à tout moment."
              />
            </div>
            <div className="flex items-center gap-0.5">
              <Link to="/notifications" className="relative p-2 rounded-lg hover:bg-muted transition-colors">
                <Bell size={20} className="text-foreground" />
                {unreadCount > 0 && (
                  <span className="absolute top-1 right-1 w-4 h-4 bg-destructive text-destructive-foreground rounded-full text-[9px] font-bold flex items-center justify-center">
                    {unreadCount}
                  </span>
                )}
              </Link>
              <FeatureHint
                id="home.notifications"
                label="🔔 Notifications"
                description="Recevez les réponses des artisans, devis et rappels de rendez-vous en temps réel."
              />
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-2xl mx-auto px-4">
        {/* Bloc 1 — Recherche principale (dominant) */}
        <section className="pt-8 pb-2">
          <div className="flex items-center gap-2">
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground">
              Trouvez un professionnel
            </h1>
            <FeatureHint
              id="home.search"
              label="🔍 Recherche intelligente"
              description="Tapez un métier (plombier, dahen…) ou décrivez votre besoin en français, arabe ou dialecte tunisien."
              emoji="🔍"
            />
          </div>
          <p className="mt-1.5 text-sm text-muted-foreground">
            Rapide. Vérifié. Près de chez vous.
          </p>
          <div className="relative">
            <SmartSearchBar
              value={searchQuery}
              onChange={setSearchQuery}
              suggestions={popularSuggestions}
            />
            <div className="absolute -top-1 end-0 flex items-center gap-1">
              <FeatureHint
                id="home.voice"
                label="🎤 Recherche vocale (Daggech)"
                description="Dites « Daggech » suivi de votre besoin (ex. « Daggech n7eb dahen »). L'app comprend le dialecte tunisien."
                emoji="🎤"
              />
            </div>
          </div>
          <div className="mt-2 flex items-center gap-2">
            <AdvancedFilters value={filters} onChange={setFilters} />
            <FeatureHint
              id="home.filters"
              label="🧠 Filtres intelligents"
              description="Affinez par type (artisan/entreprise), proximité, vérification, disponibilité, note minimale et sponsorisés."
              emoji="🧠"
            />
          </div>
        </section>

        {guest && <GuestInviteToast />}


        {/* Bloc 2 — Catégories populaires (filtre vivant pour tous les blocs ci-dessous) */}
        <Section
          title="Métiers populaires"
          subtitle={selectedCategory ? `Filtré par ${tCategory(selectedCategory, locale)}` : "Touche un métier pour filtrer la page"}
          hint={{ id: "home.categories", label: "📂 Catégories de services", description: "Touche un métier pour filtrer toutes les sections ci-dessous (disponibles, recommandés, demandes, entreprises…).", emoji: "📂" }}
        >
          <div
            role="tablist"
            aria-label="Filtres par métier"
            data-coach="categories"
            className="flex gap-2 overflow-x-auto hide-scrollbar -mx-4 px-4 pb-1 snap-x"
          >
            <button
              type="button"
              role="tab"
              aria-selected={selectedCategory === null}
              onClick={() => setSelectedCategory(null)}
              className={`snap-start shrink-0 inline-flex items-center gap-1.5 h-9 px-3.5 rounded-full text-xs font-semibold border transition ${
                selectedCategory === null
                  ? "bg-primary text-primary-foreground border-primary shadow-[0_6px_18px_-12px_hsl(var(--primary)/0.6)]"
                  : "bg-card text-foreground/75 border-primary/15 hover:border-primary/40 hover:text-foreground"
              }`}
            >
              <span aria-hidden="true">✨</span>
              <span>Tout</span>
            </button>
            {categoryList.map((cat) => {
              const active = selectedCategory === cat.name;
              return (
                <button
                  key={cat.name}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setSelectedCategory(active ? null : cat.name)}
                  className={`snap-start shrink-0 inline-flex items-center gap-1.5 h-9 px-3.5 rounded-full text-xs font-semibold border transition whitespace-nowrap ${
                    active
                      ? "bg-primary text-primary-foreground border-primary shadow-[0_6px_18px_-12px_hsl(var(--primary)/0.6)]"
                      : "bg-card text-foreground/75 border-primary/15 hover:border-primary/40 hover:text-foreground"
                  }`}
                >
                  <span aria-hidden="true" className="text-sm leading-none">{cat.emoji}</span>
                  <span>{tCategory(cat.name, locale)}</span>
                </button>
              );
            })}
          </div>
        </Section>


        {/* Bloc 3 — Disponible maintenant */}
        {filters.type !== "company" && (
        <>

        <Section
          title="Disponible maintenant"
          subtitle="Professionnels qui répondent en quelques minutes"
        >
          <div className="space-y-2">
            {availableNow.map((w) => (
              <Link
                key={w.id}
                to="/worker/$workerId"
                params={{ workerId: w.id }}
                className="flex items-center gap-3 p-3 rounded-2xl bg-card border border-border hover:border-primary/30 hover:shadow-sm transition"
              >
                <img src={w.avatar} alt={w.name} loading="lazy" className="w-12 h-12 rounded-xl bg-muted object-cover" />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-1.5">
                    <p className="font-semibold text-sm truncate">{w.name}</p>
                    {w.verified && <BadgeCheck size={14} className="text-primary shrink-0" />}
                  </div>
                  <p className="text-xs text-muted-foreground truncate">{w.profession} · {w.city}</p>
                  <p className="text-[11px] text-muted-foreground mt-0.5 flex items-center gap-1">
                    <Clock size={11} /> Répond en moins de 5 min
                  </p>
                </div>
                <span className="text-[10px] font-semibold px-2 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-100 dark:bg-emerald-950/40 dark:text-emerald-300 dark:border-emerald-900 shrink-0">
                  Disponible
                </span>
              </Link>
            ))}
          </div>
        </Section>

        {/* Bloc 4 — Recommandés près de chez vous */}
        <Section title="Recommandés près de chez vous" link={{ to: "/browse", label: "Voir tout" }}>
          <div className="space-y-2">
            {recommended.map((w) => (
              <Link
                key={w.id}
                to="/worker/$workerId"
                params={{ workerId: w.id }}
                className="flex items-center gap-3 p-3 rounded-2xl bg-card border border-border hover:border-primary/30 hover:shadow-sm transition"
              >
                <img src={w.avatar} alt={w.name} loading="lazy" className="w-12 h-12 rounded-xl bg-muted object-cover" />
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-sm truncate">{w.name}</p>
                  <p className="text-xs text-muted-foreground truncate">{w.profession}</p>
                  <div className="flex items-center gap-2 mt-0.5 text-[11px] text-muted-foreground">
                    <span className="flex items-center gap-0.5 text-amber-600">
                      <Star size={11} fill="currentColor" /> {w.rating.toFixed(1)}
                    </span>
                    <span>· {w.reviewsCount} avis</span>
                    <span>· {w.city}</span>
                  </div>
                </div>
                <ChevronRight size={16} className="text-muted-foreground shrink-0" />
              </Link>
            ))}
          </div>
        </Section>

        {/* Bloc 5 — Nouvelles demandes */}
        <Section
          title="Nouvelles demandes"
          subtitle="Opportunités récentes pour les artisans"
          hint={{ id: "home.requests-feed", label: "🚀 Suivi du statut des demandes", description: "Voyez en direct ce que d'autres cherchent. Les artisans peuvent y répondre rapidement.", emoji: "🚀" }}
        >
          <ul data-coach="recent-requests" className="divide-y divide-border rounded-2xl border border-border bg-card overflow-hidden">
            {recentRequests.map((r) => (
              <li key={r.id} className="flex items-center justify-between px-4 py-3">
                <div className="min-w-0">
                  <p className="text-sm font-medium text-foreground truncate">{r.need}</p>
                  <p className="text-[11px] text-muted-foreground mt-0.5">{r.city} · {r.ago}</p>
                </div>
                <Link
                  to="/requests"
                  className="text-xs font-semibold text-primary hover:underline shrink-0 ms-3"
                >
                  Voir
                </Link>
              </li>
            ))}
          </ul>
        </Section>

        {/* Bloc 6 — Professionnels vérifiés (tabs 4 par 4) */}
        <Section title="Professionnels vérifiés">
          <div className="grid grid-cols-2 gap-2">
            {verifiedSlice.map((w) => (
              <Link
                key={w.id}
                to="/worker/$workerId"
                params={{ workerId: w.id }}
                className="p-3 rounded-2xl bg-card border border-border hover:border-primary/30 hover:shadow-sm transition"
              >
                <div className="flex items-center gap-2.5">
                  <img src={w.avatar} alt={w.name} loading="lazy" className="w-10 h-10 rounded-lg bg-muted object-cover" />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1">
                      <p className="text-xs font-semibold truncate">{w.name}</p>
                      {w.verified && <BadgeCheck size={12} className="text-primary shrink-0" />}
                    </div>
                    <p className="text-[11px] text-muted-foreground truncate">{w.profession}</p>
                  </div>
                </div>
                <div className="mt-2 flex items-center justify-between text-[11px] text-muted-foreground">
                  <span className="flex items-center gap-0.5 text-amber-600">
                    <Star size={10} fill="currentColor" /> {w.rating.toFixed(1)}
                  </span>
                  {w.verified && (
                    <span className="px-1.5 py-0.5 rounded-md bg-muted text-foreground/70 font-medium">
                      Vérifié
                    </span>
                  )}
                </div>
              </Link>
            ))}
          </div>
          {verifiedPages > 1 && (
            <div className="mt-3 flex items-center justify-center gap-1.5">
              {Array.from({ length: verifiedPages }).map((_, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => setVerifiedPage(i)}
                  aria-label={`Page ${i + 1}`}
                  className={`h-1.5 rounded-full transition-all ${
                    i === verifiedPage ? "w-6 bg-primary" : "w-1.5 bg-muted-foreground/30 hover:bg-muted-foreground/50"
                  }`}
                />
              ))}
            </div>
          )}
        </Section>

        </>
        )}

        {/* Bloc 7 — Entreprises recommandées */}
        {filters.type !== "artisan" && (
        <Section title="Entreprises recommandées" link={{ to: "/entreprises", label: "Voir tout" }}>

          <div className="space-y-2">
            {recommendedCompanies.map((c) => (
              <Link
                key={c.id}
                to="/company/$companyId"
                params={{ companyId: c.id }}
                className="flex items-center gap-3 p-3 rounded-2xl bg-card border border-border hover:border-primary/30 hover:shadow-sm transition"
              >
                <img src={c.logo} alt={c.name} loading="lazy" className="w-12 h-12 rounded-xl bg-muted object-cover" />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-1.5">
                    <p className="font-semibold text-sm truncate">{c.name}</p>
                    {c.verified && <BadgeCheck size={14} className="text-primary shrink-0" />}
                  </div>
                  <p className="text-xs text-muted-foreground truncate">{c.category} · {c.city}</p>
                </div>
                <ChevronRight size={16} className="text-muted-foreground shrink-0" />
              </Link>
            ))}
          </div>
        </Section>
        )}


        {/* Bloc 8 — Un seul professionnel sponsorisé */}
        {sponsored && (
          <Section title="Suggestion pour vous">
            <Link
              to="/worker/$workerId"
              params={{ workerId: sponsored.id }}
              className="block rounded-2xl bg-card border border-border hover:border-primary/30 hover:shadow-sm transition overflow-hidden"
            >
              <div className="flex items-center gap-3 p-4">
                <img src={sponsored.avatar} alt={sponsored.name} loading="lazy" className="w-14 h-14 rounded-xl bg-muted object-cover" />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-1.5">
                    <p className="font-semibold text-sm truncate">{sponsored.name}</p>
                    {sponsored.verified && <BadgeCheck size={14} className="text-primary shrink-0" />}
                  </div>
                  <p className="text-xs text-muted-foreground truncate">{sponsored.profession} · {sponsored.city}</p>
                  <p className="text-[11px] text-muted-foreground mt-1 line-clamp-2">
                    {sponsored.bio}
                  </p>
                </div>
              </div>
              <div className="px-4 pb-3 flex items-center justify-between">
                <span className="text-[10px] uppercase tracking-wider text-muted-foreground/70 font-medium">
                  Sponsorisé
                </span>
                <span className="text-xs font-semibold text-primary inline-flex items-center gap-0.5">
                  Contacter <ChevronRight size={14} />
                </span>
              </div>
            </Link>
          </Section>
        )}

        {/* Bloc 9 — Chiffres de confiance (strip compact horizontal) */}
        <section className="mt-8">
          <div className="rounded-2xl bg-card/80 border border-primary/10 px-3 py-2.5 shadow-[0_4px_14px_-10px_hsl(var(--primary)/0.35)]">
            <div className="grid grid-cols-4 gap-1 divide-x divide-border/60 [&>*+*]:ps-2">
              {[
                { v: 12500, l: "Artisans" },
                { v: 4300, l: "Entreprises" },
                { v: 25000, l: "Demandes" },
                { v: 50000, l: "Utilisateurs" },
              ].map((s) => (
                <div key={s.l} className="text-center min-w-0">
                  <CountUp
                    value={s.v}
                    className="text-sm sm:text-base font-bold tracking-tight text-foreground tabular-nums"
                  />
                  <p className="text-[10px] text-muted-foreground mt-0.5 truncate">{s.l}</p>
                </div>
              ))}
            </div>
          </div>
        </section>



        {/* Bloc 10 — Avis récents */}
        <Section title="Ils nous font confiance">
          <div className="space-y-2">
            {reviews.slice(0, 3).map((r) => (
              <div key={r.id} className="rounded-2xl bg-card border border-border p-4">
                <div className="flex items-center justify-between">
                  <p className="text-sm font-semibold">{r.name}</p>
                  <div className="flex items-center gap-0.5 text-amber-500">
                    {Array.from({ length: r.rating }).map((_, i) => (
                      <Star key={i} size={12} fill="currentColor" />
                    ))}
                  </div>
                </div>
                <p className="mt-1.5 text-xs text-muted-foreground leading-relaxed">{r.text}</p>
              </div>
            ))}
          </div>
        </Section>

      </main>

      {/* CTA Publier — bouton circulaire compact à côté du micro Daggech */}
      <div className="fixed end-20 bottom-20 z-40 flex items-center gap-1">
        <button
          onClick={() =>
            requireAuth(() => setRequestOpen(true), {
              message: "Publier une demande",
              hint: "Connectez-vous pour envoyer votre demande aux artisans.",
            })
          }
          aria-label="Publier une demande de service"
          title="Publier une demande"
          className="w-12 h-12 rounded-full bg-gradient-to-br from-primary to-primary/80 text-primary-foreground flex items-center justify-center shadow-[0_10px_24px_-10px_hsl(var(--primary)/0.7)] ring-1 ring-primary/30 active:scale-90 transition"
        >
          <span className="text-2xl font-light leading-none -mt-0.5">+</span>
        </button>
        <FeatureHint
          id="home.publish"
          label="📩 Publier une demande"
          description="Décrivez votre besoin (texte + photos). Les artisans qualifiés vous répondent avec un devis."
          emoji="📩"
        />
      </div>



      {requestOpen && <RequestModal onClose={() => setRequestOpen(false)} />}
      <LocationSelector
        open={locationOpen}
        onClose={() => setLocationOpen(false)}
        onSelect={(c) => setSelectedCity(c)}
      />

      {/* Système d'aide intelligent — 1 aide max par session, non bloquant */}
      <CoachTour
        steps={[
          {
            id: "home.search.v1",
            targetSelector: '[data-coach="search"]',
            title: "Trouvez un pro en quelques mots",
            message: "Tape un métier (plombier, dahen…) ou décris ton besoin. C'est tout.",
          },
          {
            id: "home.categories.v1",
            targetSelector: '[data-coach="categories"]',
            title: "Explore par métier",
            message: "Glisse pour parcourir les métiers les plus demandés près de chez toi.",
          },
          {
            id: "home.recent.v1",
            targetSelector: '[data-coach="recent-requests"]',
            title: "Demandes en direct",
            message: "Vois ce que d'autres recherchent en ce moment — utile pour les artisans.",
          },
        ]}
      />
    </div>
  );
}

function GuestInviteToast() {
  const [open, setOpen] = useState(true);
  useEffect(() => {
    const t = window.setTimeout(() => setOpen(false), 3000);
    return () => window.clearTimeout(t);
  }, []);

  if (!open) return null;
  return (
    <div
      role="status"
      className="mt-4 flex items-center gap-3 rounded-full border border-border bg-card/95 backdrop-blur px-3.5 py-2 shadow-[0_8px_24px_-14px_hsl(var(--primary)/0.35)] animate-in fade-in slide-in-from-top-1"
    >
      <span aria-hidden="true" className="text-base leading-none">👋</span>
      <p className="text-xs text-foreground/85 flex-1 truncate">
        Mode invité — connecte-toi pour publier et contacter.
      </p>
      <button
        type="button"
        onClick={() => {
          setGuestMode(false);
          window.location.assign("/login?mode=signin");
        }}
        className="text-[11px] font-semibold text-primary px-2.5 py-1 rounded-full hover:bg-primary/10 transition shrink-0"
      >
        Se connecter
      </button>
      <button
        type="button"
        aria-label="Fermer"
        onClick={() => setOpen(false)}
        className="text-muted-foreground hover:text-foreground text-sm leading-none shrink-0"
      >
        ×
      </button>
    </div>
  );
}


function Section({
  title,
  subtitle,
  link,
  hint,
  children,
}: {
  title: string;
  subtitle?: string;
  link?: { to: string; label: string };
  hint?: { id: string; label: string; description: string; emoji?: string };
  children: React.ReactNode;
}) {
  return (
    <section className="mt-8">
      <div className="flex items-end justify-between mb-3">
        <div>
          <div className="flex items-center gap-1.5">
            <h2 className="text-base font-semibold tracking-tight text-foreground">{title}</h2>
            {hint && <FeatureHint {...hint} />}
          </div>
          {subtitle && <p className="text-xs text-muted-foreground mt-0.5">{subtitle}</p>}
        </div>
        {link && (
          <Link to={link.to} className="text-xs font-semibold text-primary inline-flex items-center gap-0.5 hover:underline">
            {link.label} <ChevronRight size={13} />
          </Link>
        )}
      </div>
      {children}
    </section>
  );
}
