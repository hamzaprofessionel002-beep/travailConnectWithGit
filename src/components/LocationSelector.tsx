/**
 * Location selector modal — search, GPS, popular cities.
 */
import { useState, useEffect, useRef } from "react";
import { X, Search, MapPin, Navigation, Clock, Star } from "lucide-react";
import { useGeolocation } from "@/hooks/useGeolocation";

const POPULAR_CITIES = [
  "Tunis", "Sfax", "Sousse", "Kairouan", "Bizerte",
  "Gabès", "Ariana", "Gafsa", "Monastir", "Ben Arous",
  "Nabeul", "Médenine", "Mahdia", "Kasserine", "Hammamet",
];

const CACHE_KEY_RECENT = "tc.location.recent";
const CACHE_KEY_SELECTED = "tc.location.selected";

function getRecent(): string[] {
  try {
    return JSON.parse(localStorage.getItem(CACHE_KEY_RECENT) || "[]").slice(0, 5);
  } catch { return []; }
}
function addRecent(city: string) {
  const list = getRecent().filter((c) => c !== city);
  list.unshift(city);
  localStorage.setItem(CACHE_KEY_RECENT, JSON.stringify(list.slice(0, 5)));
}

export function getSelectedLocation(): string | null {
  try { return localStorage.getItem(CACHE_KEY_SELECTED); } catch { return null; }
}

interface Props {
  open: boolean;
  onClose: () => void;
  onSelect: (city: string) => void;
}

export function LocationSelector({ open, onClose, onSelect }: Props) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<string[]>([]);
  const [searching, setSearching] = useState(false);
  const [gpsLoading, setGpsLoading] = useState(false);
  const recent = getRecent();
  const inputRef = useRef<HTMLInputElement>(null);
  const debounceRef = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => {
    if (open) setTimeout(() => inputRef.current?.focus(), 100);
  }, [open]);

  useEffect(() => {
    if (!query.trim()) { setResults([]); return; }
    clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(async () => {
      setSearching(true);
      try {
        const res = await fetch(
          `https://nominatim.openstreetmap.org/search?format=jsonv2&q=${encodeURIComponent(query + " Tunisia")}&limit=6&accept-language=fr`
        );
        const data = await res.json() as { display_name?: string }[];
        setResults(
          data
            .map((d) => (typeof d?.display_name === "string" ? d.display_name.split(",")[0]?.trim() ?? "" : ""))
            .filter(Boolean)
        );
      } catch { setResults([]); }
      setSearching(false);
    }, 400);
  }, [query]);

  function select(city: string) {
    addRecent(city);
    localStorage.setItem(CACHE_KEY_SELECTED, city);
    onSelect(city);
    onClose();
  }

  async function handleGPS() {
    if (!navigator.geolocation) return;
    setGpsLoading(true);
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        try {
          const res = await fetch(
            `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${pos.coords.latitude}&lon=${pos.coords.longitude}&accept-language=fr`
          );
          const data = await res.json() as { address?: { city?: string; town?: string; village?: string } };
          const city = data.address?.city || data.address?.town || data.address?.village || "Tunisie";
          select(city);
        } catch { /* ignore */ }
        setGpsLoading(false);
      },
      () => setGpsLoading(false),
      { timeout: 8000 }
    );
  }

  if (!open) return null;

  const filtered = query.trim()
    ? results
    : POPULAR_CITIES.filter((c) => !recent.includes(c));

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center">
      <div className="absolute inset-0 bg-foreground/40 backdrop-blur-sm" onClick={onClose} />
      <div className="relative w-full max-w-lg bg-card rounded-t-2xl sm:rounded-2xl max-h-[85vh] overflow-hidden animate-in slide-in-from-bottom-4 duration-300">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-border">
          <h2 className="text-base font-bold">📍 Choisir une localisation</h2>
          <button onClick={onClose} className="p-1 rounded-full hover:bg-secondary"><X size={20} /></button>
        </div>

        {/* Search */}
        <div className="p-4 pb-2">
          <div className="relative">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <input
              ref={inputRef}
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Rechercher une ville…"
              className="w-full h-11 pl-10 pr-4 rounded-xl bg-secondary text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/30"
            />
          </div>
        </div>

        {/* GPS button */}
        <div className="px-4 pb-3">
          <button
            onClick={handleGPS}
            disabled={gpsLoading}
            className="w-full flex items-center gap-3 p-3 rounded-xl bg-primary/10 text-primary active:scale-[0.98] transition-transform disabled:opacity-50"
          >
            <Navigation size={18} className={gpsLoading ? "animate-spin" : ""} />
            <span className="text-sm font-medium">
              {gpsLoading ? "Localisation en cours…" : "Utiliser ma position GPS"}
            </span>
          </button>
        </div>

        <div className="px-4 pb-4 overflow-y-auto max-h-[50vh] space-y-4">
          {/* Recent */}
          {!query.trim() && recent.length > 0 && (
            <div>
              <p className="text-xs font-semibold text-muted-foreground mb-2 flex items-center gap-1"><Clock size={12} /> Récentes</p>
              <div className="flex flex-wrap gap-2">
                {recent.map((c) => (
                  <button
                    key={c}
                    onClick={() => select(c)}
                    className="px-3 py-1.5 rounded-full bg-secondary text-xs font-medium active:scale-95 transition-transform"
                  >
                    {c}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Results / Popular */}
          <div>
            <p className="text-xs font-semibold text-muted-foreground mb-2 flex items-center gap-1">
              {query.trim() ? <><Search size={12} /> Résultats</> : <><Star size={12} /> Villes populaires</>}
            </p>
            {searching && <p className="text-xs text-muted-foreground py-2">Recherche…</p>}
            <div className="space-y-1">
              {filtered.map((c) => (
                <button
                  key={c}
                  onClick={() => select(c)}
                  className="w-full flex items-center gap-3 p-3 rounded-xl text-left hover:bg-secondary active:bg-secondary/80 transition-colors"
                >
                  <MapPin size={16} className="text-muted-foreground shrink-0" />
                  <span className="text-sm">{c}</span>
                </button>
              ))}
              {query.trim() && !searching && filtered.length === 0 && (
                <p className="text-xs text-muted-foreground py-3 text-center">Aucun résultat</p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
