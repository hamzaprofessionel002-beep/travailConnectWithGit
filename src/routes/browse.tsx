import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { useState, useEffect } from "react";
import { Search, BadgeCheck, Loader2, ChevronRight, Sparkles, SlidersHorizontal, MapPin, Crown, Mic, Map as MapIcon, X } from "lucide-react";
import { workers as staticWorkers, type Worker } from "@/data/workers";
import { companies as staticCompanies, type Company } from "@/data/companies";
import { fetchWorkers, fetchCompanies } from "@/integrations/firebase/services";
import { WorkerCard } from "@/components/WorkerCard";
import { CompanyCard } from "@/components/CompanyCard";
import { CategoryFilter } from "@/components/CategoryFilter";
import { useAppStore } from "@/store/useAppStore";
import { useT } from "@/i18n/useT";


// Freemium: tous les résultats sont visibles. Les profils premium remontent en tête.


type SearchParams = { tab?: "all" | "workers" | "companies"; category?: string };

export const Route = createFileRoute("/browse")({
  component: BrowsePage,
  validateSearch: (search: Record<string, unknown>): SearchParams => ({
    tab: (search.tab as SearchParams["tab"]) || undefined,
    category: (search.category as string) || undefined,
  }),
  head: () => ({
    meta: [
      { title: "Explorer — Travail Connect" },
      { name: "description", content: "Parcourir artisans et entreprises de services en Tunisie." },
    ],
  }),
});

function BrowsePage() {
  const { tab, category } = Route.useSearch();
  const navigate = useNavigate({ from: "/browse" });
  const activeTab = tab ?? "all";
  const selectedCategory = category ?? null;
  const [verifiedOnly, setVerifiedOnly] = useState(false);
  const [availableNow, setAvailableNow] = useState(false);
  const [premiumOnly, setPremiumOnly] = useState(false);
  const [minRating, setMinRating] = useState(0);
  const [maxDistanceKm, setMaxDistanceKm] = useState(0); // 0 = any
  const [maxPrice, setMaxPrice] = useState(0); // 0 = any (DT/h)
  const [minExperience, setMinExperience] = useState(0); // years
  const [city, setCity] = useState<string>("");
  const [advancedOpen, setAdvancedOpen] = useState(false);
  const [mapOpen, setMapOpen] = useState(false);
  const { searchQuery, setSearchQuery } = useAppStore();
  const t = useT();

  const [allWorkers, setAllWorkers] = useState<Worker[]>(staticWorkers);
  const [allCompanies, setAllCompanies] = useState<Company[]>(staticCompanies);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    Promise.all([fetchWorkers(), fetchCompanies()])
      .then(([ws, cs]) => {
        if (!cancelled) {
          setAllWorkers(ws);
          setAllCompanies(cs);
        }
      })
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, []);


  const setTab = (next: SearchParams["tab"]) =>
    navigate({ search: (prev: SearchParams) => ({ ...prev, tab: next }) });
  const setCategory = (next: string | null) =>
    navigate({ search: (prev: SearchParams) => ({ ...prev, category: next ?? undefined }) });

  const q = (searchQuery ?? "").toLowerCase();
  const cityQ = city.trim().toLowerCase();

  const filteredWorkers = allWorkers.filter((w) => {
    if (selectedCategory && w.category !== selectedCategory) return false;
    if (verifiedOnly && !w.verified) return false;
    if (premiumOnly && !w.verified) return false;
    if (availableNow && !w.available) return false;
    if (minRating > 0 && (w.rating ?? 0) < minRating) return false;
    if (maxPrice > 0 && (w.hourlyRate ?? 0) > maxPrice) return false;
    if (minExperience > 0 && (w.experience ?? 0) < minExperience) return false;
    if (cityQ && !(w.city ?? "").toLowerCase().includes(cityQ)) return false;
    if (q && !(w.name ?? "").toLowerCase().includes(q) && !(w.profession ?? "").toLowerCase().includes(q)) return false;
    return true;
  });

  const filteredCompanies = allCompanies.filter((c) => {
    if (selectedCategory && c.category !== selectedCategory) return false;
    if (verifiedOnly && !c.verified) return false;
    if (premiumOnly && !c.verified) return false;
    if (availableNow && !c.available) return false;
    if (minRating > 0 && (c.rating ?? 0) < minRating) return false;
    if (cityQ && !(c.city ?? "").toLowerCase().includes(cityQ)) return false;
    if (q && !(c.name ?? "").toLowerCase().includes(q) && !(c.category ?? "").toLowerCase().includes(q)) return false;
    return true;
  });

  // Split free vs locked. Verified/promoted appear first, then by rating.
  const sortPriority = <T extends { verified?: boolean; rating?: number }>(arr: T[]) =>
    [...arr].sort((a, b) => Number(!!b.verified) - Number(!!a.verified) || (b.rating ?? 0) - (a.rating ?? 0));

  const sortedWorkers = sortPriority(filteredWorkers);
  const sortedCompanies = sortPriority(filteredCompanies);

  const totalResults = sortedWorkers.length + sortedCompanies.length;

  const startVoiceSearch = () => {
    const Ctor = (window as any).webkitSpeechRecognition || (window as any).SpeechRecognition;
    if (!Ctor) {
      alert("Recherche vocale non supportée sur ce navigateur");
      return;
    }
    const rec = new Ctor();
    rec.lang = "ar-TN";
    rec.continuous = false;
    rec.interimResults = false;
    rec.onresult = (e: any) => {
      const txt = e.results[0]?.[0]?.transcript ?? "";
      if (txt) setSearchQuery(txt);
    };
    try { rec.start(); } catch { /* ignore */ }
  };

  const resetFilters = () => {
    setVerifiedOnly(false);
    setAvailableNow(false);
    setPremiumOnly(false);
    setMinRating(0);
    setMaxDistanceKm(0);
    setMaxPrice(0);
    setMinExperience(0);
    setCity("");
  };

  const activeFiltersCount = [verifiedOnly, availableNow, premiumOnly, minRating > 0, maxDistanceKm > 0, maxPrice > 0, minExperience > 0, !!cityQ].filter(Boolean).length;




  return (
    <div className="pb-20">
      <div className="sticky top-0 z-40 bg-card/95 backdrop-blur-md border-b border-border">
        <div className="max-w-lg mx-auto">
          <div className="px-4 pt-3 pb-2">
            <div className="relative">
              <input
                type="text"
                placeholder="Chercher un artisan, métier ou ville…"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full h-11 ps-4 pe-24 rounded-2xl bg-secondary text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/30 border border-primary/10"
              />
              <div className="absolute end-1.5 top-1/2 -translate-y-1/2 flex items-center gap-1">
                <button
                  type="button"
                  onClick={startVoiceSearch}
                  aria-label="Recherche vocale"
                  className="w-8 h-8 rounded-lg bg-primary/10 text-primary hover:bg-primary/15 flex items-center justify-center transition"
                >
                  <Mic size={14} />
                </button>
                <button
                  type="button"
                  aria-label="Rechercher"
                  className="w-8 h-8 rounded-lg bg-primary text-primary-foreground hover:opacity-95 flex items-center justify-center transition"
                >
                  <Search size={14} />
                </button>
              </div>
            </div>
          </div>

          <div className="flex gap-1 px-4 pb-2 items-center overflow-x-auto hide-scrollbar">
            {([
              ["all", t("browse.all")],
              ["workers", t("browse.workers")],
              ["companies", t("browse.companies")],
            ] as const).map(([key, label]) => (
              <button
                key={key}
                onClick={() => setTab(key)}
                className={`shrink-0 px-3 py-1.5 rounded-full text-xs font-medium transition-all ${
                  activeTab === key ? "bg-primary text-primary-foreground" : "bg-secondary text-secondary-foreground"
                }`}
              >
                {label}
              </button>
            ))}
            <button
              onClick={() => setAdvancedOpen((v) => !v)}
              className={`ms-auto shrink-0 inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full text-xs font-medium transition-all border ${
                advancedOpen || activeFiltersCount > 0
                  ? "bg-primary text-primary-foreground border-primary"
                  : "bg-secondary text-secondary-foreground border-transparent"
              }`}
            >
              <SlidersHorizontal size={13} />
              Filtres
              {activeFiltersCount > 0 && (
                <span className="ms-0.5 inline-flex items-center justify-center min-w-4 h-4 px-1 rounded-full bg-primary-foreground/25 text-[10px] font-bold">
                  {activeFiltersCount}
                </span>
              )}
            </button>
            <button
              onClick={() => setMapOpen((v) => !v)}
              aria-pressed={mapOpen}
              className={`shrink-0 inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full text-xs font-medium transition-all ${
                mapOpen ? "bg-primary text-primary-foreground" : "bg-secondary text-secondary-foreground"
              }`}
            >
              <MapIcon size={13} /> Carte
            </button>
          </div>

          {/* Filtres rapides : chips toggle */}
          <div className="flex gap-1.5 px-4 pb-2 overflow-x-auto hide-scrollbar">
            <FilterChip active={verifiedOnly} onClick={() => setVerifiedOnly((v) => !v)} icon={<BadgeCheck size={12} />} label="Vérifié" />
            <FilterChip active={premiumOnly} onClick={() => setPremiumOnly((v) => !v)} icon={<Crown size={12} />} label="Premium" />
            <FilterChip active={availableNow} onClick={() => setAvailableNow((v) => !v)} label="🟢 Dispo" />
            <FilterChip active={minRating >= 4} onClick={() => setMinRating(minRating >= 4 ? 0 : 4)} label="⭐ 4+" />
            <FilterChip active={maxDistanceKm > 0 && maxDistanceKm <= 5} onClick={() => setMaxDistanceKm(maxDistanceKm === 5 ? 0 : 5)} icon={<MapPin size={12} />} label="< 5 km" />
          </div>

          {/* Panel filtres avancés */}
          {advancedOpen && (
            <div className="px-4 pb-3 pt-1 space-y-3 border-t border-border/60 bg-background/60">
              <div className="grid grid-cols-2 gap-3 pt-3">
                <label className="block">
                  <span className="text-[11px] font-medium text-muted-foreground">📍 Ville</span>
                  <input
                    type="text"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    placeholder="Tunis, Sfax…"
                    className="mt-1 w-full h-9 px-3 rounded-lg bg-secondary text-xs focus:outline-none focus:ring-2 focus:ring-primary/30"
                  />
                </label>
                <label className="block">
                  <span className="text-[11px] font-medium text-muted-foreground">📏 Distance max ({maxDistanceKm || "∞"} km)</span>
                  <input
                    type="range" min={0} max={50} step={5}
                    value={maxDistanceKm}
                    onChange={(e) => setMaxDistanceKm(Number(e.target.value))}
                    className="mt-2 w-full accent-primary"
                  />
                </label>
                <label className="block">
                  <span className="text-[11px] font-medium text-muted-foreground">⭐ Note min ({minRating || "—"})</span>
                  <input
                    type="range" min={0} max={5} step={0.5}
                    value={minRating}
                    onChange={(e) => setMinRating(Number(e.target.value))}
                    className="mt-2 w-full accent-primary"
                  />
                </label>
                <label className="block">
                  <span className="text-[11px] font-medium text-muted-foreground">💰 Prix max ({maxPrice ? `${maxPrice} DT/h` : "—"})</span>
                  <input
                    type="range" min={0} max={200} step={10}
                    value={maxPrice}
                    onChange={(e) => setMaxPrice(Number(e.target.value))}
                    className="mt-2 w-full accent-primary"
                  />
                </label>
                <label className="block col-span-2">
                  <span className="text-[11px] font-medium text-muted-foreground">🧠 Expérience min ({minExperience || 0} ans)</span>
                  <input
                    type="range" min={0} max={20} step={1}
                    value={minExperience}
                    onChange={(e) => setMinExperience(Number(e.target.value))}
                    className="mt-2 w-full accent-primary"
                  />
                </label>
              </div>
              <div className="flex items-center justify-between gap-2 pt-1">
                <button
                  type="button"
                  onClick={resetFilters}
                  className="text-xs font-semibold text-muted-foreground hover:text-foreground inline-flex items-center gap-1"
                >
                  <X size={12} /> Réinitialiser
                </button>
                <button
                  type="button"
                  onClick={() => setAdvancedOpen(false)}
                  className="text-xs font-semibold px-3 py-1.5 rounded-full bg-primary text-primary-foreground"
                >
                  Appliquer
                </button>
              </div>
            </div>
          )}

          <CategoryFilter value={selectedCategory} onChange={setCategory} />
        </div>
      </div>

      {/* Carte (placeholder visuel — intégration map future) */}
      {mapOpen && (
        <div className="max-w-lg mx-auto px-4 mt-3">
          <div className="relative h-44 rounded-2xl border border-primary/15 bg-gradient-to-br from-primary/10 via-primary/5 to-background overflow-hidden flex items-center justify-center">
            <div className="absolute inset-0 opacity-30 bg-[radial-gradient(circle_at_30%_40%,hsl(var(--primary)/0.25),transparent_60%),radial-gradient(circle_at_70%_60%,hsl(var(--primary)/0.2),transparent_55%)]" />
            <div className="relative text-center">
              <MapIcon size={28} className="mx-auto text-primary" />
              <p className="mt-1 text-xs font-medium">Carte des pros près de vous</p>
              <p className="text-[10px] text-muted-foreground">{totalResults} résultat(s) géolocalisés</p>
            </div>
          </div>
        </div>
      )}



      <div className="max-w-lg mx-auto px-4 mt-3 space-y-3">
        <Link
          to="/showroom"
          className="block p-3 rounded-2xl bg-card tc-shadow-card border border-border active:scale-[0.99] transition"
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center shrink-0 text-lg">🛍️</div>
            <div className="flex-1 min-w-0">
              <p className="font-semibold text-sm leading-tight">Showroom Société</p>
              <p className="text-[11px] text-muted-foreground mt-0.5">Produits, formations, promos & tutos pros</p>
            </div>
            <ChevronRight size={16} className="text-muted-foreground" />
          </div>
        </Link>
        {loading && (
          <div className="flex justify-center py-8">
            <Loader2 className="animate-spin text-muted-foreground" size={24} />
          </div>
        )}

        {!loading && totalResults > 0 && (
          <div className="flex items-center gap-2 px-1 pt-1 text-xs text-muted-foreground">
            <Sparkles size={13} className="text-amber-500" />
            <span>
              <span className="font-semibold text-foreground">{totalResults}</span> pros trouvés près de vous
            </span>
          </div>
        )}

        {/* FREEMIUM : tous les profils sont visibles gratuitement.
            Les pros premium (verified / boost) sont triés en tête via sortPriority. */}
        {!loading && (activeTab === "all" || activeTab === "companies") &&
          sortedCompanies.map((c) => <CompanyCard key={c.id} company={c} />)}
        {!loading && (activeTab === "all" || activeTab === "workers") &&
          sortedWorkers.map((w) => <WorkerCard key={w.id} worker={w} />)}


        {!loading && totalResults === 0 && (
          <div className="text-center py-16">
            <span className="text-4xl">🔍</span>
            <p className="mt-2 font-medium">Aucun résultat</p>
            <p className="text-sm text-muted-foreground">Essayez une autre recherche</p>
          </div>
        )}
      </div>
    </div>
  );
}

function FilterChip({
  active,
  onClick,
  label,
  icon,
}: {
  active: boolean;
  onClick: () => void;
  label: string;
  icon?: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={`shrink-0 inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full text-[11px] font-medium border transition ${
        active
          ? "bg-primary text-primary-foreground border-primary shadow-[0_4px_12px_-8px_hsl(var(--primary)/0.6)]"
          : "bg-card text-foreground/75 border-border hover:border-primary/40"
      }`}
    >
      {icon}
      {label}
    </button>
  );
}
