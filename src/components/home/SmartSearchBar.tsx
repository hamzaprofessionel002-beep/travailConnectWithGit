/**
 * SmartSearchBar — barre de recherche simplifiée et professionnelle.
 *  - input dominant + bouton loupe cliquable (lance la recherche dans /browse)
 *  - panel déroulant : suggestions de métiers + artisans trouvés + "Voir tout"
 *  - localisation dans la langue active (suggestions déjà localisées par le parent)
 */
import { useEffect, useMemo, useRef, useState } from "react";
import { Search, BadgeCheck, Star, ArrowRight } from "lucide-react";
import { Link, useNavigate } from "@tanstack/react-router";
import { workers as allWorkers } from "@/data/workers";

interface Props {
  value: string;
  onChange: (v: string) => void;
  suggestions: string[];
  placeholder?: string;
}

export function SmartSearchBar({ value, onChange, suggestions, placeholder }: Props) {
  const [focused, setFocused] = useState(false);
  const wrapRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();

  // Close dropdown on outside click
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (!wrapRef.current?.contains(e.target as Node)) setFocused(false);
    };
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, []);

  const q = value.trim().toLowerCase();
  const filteredSuggestions = useMemo(() => {
    if (!q) return suggestions.slice(0, 6);
    return suggestions.filter((s) => s.toLowerCase().includes(q)).slice(0, 6);
  }, [q, suggestions]);

  const matchedWorkers = useMemo(() => {
    if (!q) return [];
    return allWorkers
      .filter(
        (w) =>
          w.name.toLowerCase().includes(q) ||
          w.profession.toLowerCase().includes(q) ||
          w.category.toLowerCase().includes(q),
      )
      .slice(0, 3);
  }, [q]);

  const submit = () => {
    setFocused(false);
    navigate({ to: "/browse", search: { } as never });
  };

  const onKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      e.preventDefault();
      submit();
    }
  };

  const showPanel = focused && (filteredSuggestions.length > 0 || matchedWorkers.length > 0);

  return (
    <div ref={wrapRef} className="relative mt-4" data-coach="search">
      <div className="relative">
        <input
          type="text"
          placeholder={placeholder ?? "Chercher un artisan, service ou métier…"}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onFocus={() => setFocused(true)}
          onKeyDown={onKeyDown}
          className="w-full h-12 ps-4 pe-12 rounded-2xl bg-card/90 border border-primary/15 text-[15px] leading-none placeholder:text-muted-foreground focus:outline-none focus:border-primary/50 focus:ring-4 focus:ring-primary/10 shadow-[0_6px_20px_-14px_hsl(var(--primary)/0.45)] transition"
        />
        <button
          type="button"
          onClick={submit}
          aria-label="Lancer la recherche"
          className="absolute top-1/2 -translate-y-1/2 end-2 w-9 h-9 rounded-xl bg-primary text-primary-foreground flex items-center justify-center shadow-[0_6px_16px_-8px_hsl(var(--primary)/0.6)] hover:opacity-95 active:scale-95 transition"
        >
          <Search size={16} strokeWidth={2.5} />
        </button>
      </div>

      {/* Chips populaires (toujours visibles, raccourci rapide) */}
      {!focused && suggestions.length > 0 && (
        <div className="mt-2.5 flex gap-2 overflow-x-auto hide-scrollbar -mx-1 px-1">
          {suggestions.slice(0, 6).map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => onChange(s)}
              className="shrink-0 px-3 py-1.5 rounded-full bg-primary/8 text-xs font-medium text-foreground/80 border border-primary/10 hover:bg-primary/12 transition-colors"
            >
              {s}
            </button>
          ))}
        </div>
      )}

      {/* Panel déroulant : suggestions + artisans + voir tout */}
      {showPanel && (
        <div className="absolute z-50 left-0 right-0 mt-2 rounded-2xl bg-card border border-primary/15 shadow-[0_18px_40px_-18px_hsl(var(--primary)/0.45)] overflow-hidden animate-in fade-in slide-in-from-top-1">
          {filteredSuggestions.length > 0 && (
            <div className="p-2">
              <p className="px-2 py-1.5 text-[10px] uppercase tracking-wider text-muted-foreground font-semibold">
                🔎 Suggestions
              </p>
              <div className="flex flex-wrap gap-1.5 px-1.5 pb-1.5">
                {filteredSuggestions.map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => {
                      onChange(s);
                      setFocused(false);
                    }}
                    className="px-2.5 py-1.5 rounded-full bg-primary/10 hover:bg-primary/15 border border-primary/15 text-xs font-medium text-foreground/85 transition"
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>
          )}

          {matchedWorkers.length > 0 && (
            <div className="border-t border-border">
              <p className="px-3 pt-2.5 pb-1 text-[10px] uppercase tracking-wider text-muted-foreground font-semibold">
                👥 Artisans trouvés
              </p>
              <ul className="divide-y divide-border">
                {matchedWorkers.map((w) => (
                  <li key={w.id}>
                    <Link
                      to="/worker/$workerId"
                      params={{ workerId: w.id }}
                      onClick={() => setFocused(false)}
                      className="flex items-center gap-2.5 px-3 py-2 hover:bg-muted/60 transition"
                    >
                      <img
                        src={w.avatar}
                        alt={w.name}
                        loading="lazy"
                        className="w-9 h-9 rounded-lg bg-muted object-cover"
                      />
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-1">
                          <span className="text-xs font-semibold truncate">{w.name}</span>
                          {w.verified && <BadgeCheck size={12} className="text-primary shrink-0" />}
                        </div>
                        <p className="text-[11px] text-muted-foreground truncate">
                          {w.profession} · {w.city}
                        </p>
                      </div>
                      <span className="flex items-center gap-0.5 text-[11px] text-amber-600 shrink-0">
                        <Star size={11} fill="currentColor" /> {w.rating.toFixed(1)}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <button
            type="button"
            onClick={submit}
            className="w-full flex items-center justify-center gap-1.5 px-3 py-2.5 text-xs font-semibold text-primary bg-primary/[0.06] hover:bg-primary/10 border-t border-border transition"
          >
            Voir tous les résultats <ArrowRight size={13} />
          </button>
        </div>
      )}
    </div>
  );
}
