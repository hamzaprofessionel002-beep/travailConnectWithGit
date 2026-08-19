/**
 * AdvancedFilters — filtres rapides + panneau "avancés".
 * Chips toujours visibles : Vérifié, Disponible, Proximité, Top noté.
 * Panneau dépliable : Sponsorisé, Note min, Avec photos.
 */
import { useState } from "react";
import { BadgeCheck, MapPin, Star, Sparkles, SlidersHorizontal, ChevronDown, Users, Building2 } from "lucide-react";

export type EntityType = "all" | "artisan" | "company";

export interface Filters {
  type: EntityType;
  verified: boolean;
  available: boolean;
  nearby: boolean;
  topRated: boolean;
  sponsored: boolean;
  minRating: number;
}

export const defaultFilters: Filters = {
  type: "all",
  verified: false,
  available: false,
  nearby: false,
  topRated: false,
  sponsored: false,
  minRating: 0,
};


interface Props {
  value: Filters;
  onChange: (next: Filters) => void;
}

export function AdvancedFilters({ value, onChange }: Props) {
  const [open, setOpen] = useState(false);
  const set = <K extends keyof Filters>(k: K, v: Filters[K]) => onChange({ ...value, [k]: v });

  const Chip = ({
    active,
    onClick,
    icon,
    label,
  }: {
    active: boolean;
    onClick: () => void;
    icon: React.ReactNode;
    label: string;
  }) => (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium border transition ${
        active
          ? "bg-primary text-primary-foreground border-primary"
          : "bg-card border-border text-foreground/80 hover:border-primary/40"
      }`}
    >
      {icon}
      {label}
    </button>
  );

  const activeCount =
    Number(value.verified) +
    Number(value.available) +
    Number(value.nearby) +
    Number(value.topRated) +
    Number(value.sponsored) +
    (value.minRating > 0 ? 1 : 0);

  return (
    <div className="mt-4">
      <div className="flex flex-wrap gap-2 items-center">
        <Chip
          active={value.type === "artisan"}
          onClick={() => set("type", value.type === "artisan" ? "all" : "artisan")}
          icon={<Users size={13} />}
          label="Artisans"
        />
        <Chip
          active={value.type === "company"}
          onClick={() => set("type", value.type === "company" ? "all" : "company")}
          icon={<Building2 size={13} />}
          label="Entreprises"
        />
        <Chip

          active={value.verified}
          onClick={() => set("verified", !value.verified)}
          icon={<BadgeCheck size={13} />}
          label="Vérifié"
        />
        <Chip
          active={value.available}
          onClick={() => set("available", !value.available)}
          icon={<span className="text-emerald-500">●</span>}
          label="Dispo maintenant"
        />
        <Chip
          active={value.nearby}
          onClick={() => set("nearby", !value.nearby)}
          icon={<MapPin size={13} />}
          label="Proximité"
        />
        <Chip
          active={value.topRated}
          onClick={() => set("topRated", !value.topRated)}
          icon={<Star size={13} />}
          label="Top noté"
        />
        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium border border-border bg-card text-foreground/80 hover:border-primary/40 transition ms-auto"
          aria-expanded={open}
        >
          <SlidersHorizontal size={13} />
          Filtres avancés
          {activeCount > 0 && (
            <span className="ms-1 inline-flex items-center justify-center min-w-[18px] h-[18px] px-1 rounded-full bg-primary text-primary-foreground text-[10px] font-bold">
              {activeCount}
            </span>
          )}
          <ChevronDown size={13} className={`transition ${open ? "rotate-180" : ""}`} />
        </button>
      </div>

      {open && (
        <div className="mt-3 rounded-2xl border border-border bg-card p-4 space-y-3">
          <div className="flex items-center justify-between gap-3">
            <label className="text-xs font-medium text-foreground/80 inline-flex items-center gap-1.5">
              <Sparkles size={13} /> Inclure sponsorisés
            </label>
            <button
              type="button"
              onClick={() => set("sponsored", !value.sponsored)}
              aria-pressed={value.sponsored}
              className={`w-10 h-6 rounded-full relative transition ${value.sponsored ? "bg-primary" : "bg-muted"}`}
            >
              <span
                className={`absolute top-0.5 ${value.sponsored ? "end-0.5" : "start-0.5"} w-5 h-5 rounded-full bg-white shadow transition-all`}
              />
            </button>
          </div>
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-xs font-medium text-foreground/80">Note minimum</span>
              <span className="text-xs font-semibold text-foreground">
                {value.minRating > 0 ? `${value.minRating.toFixed(1)} ★` : "Toutes"}
              </span>
            </div>
            <input
              type="range"
              min={0}
              max={5}
              step={0.5}
              value={value.minRating}
              onChange={(e) => set("minRating", Number(e.target.value))}
              className="w-full accent-primary"
            />
          </div>
          <button
            type="button"
            onClick={() => onChange(defaultFilters)}
            className="text-xs text-muted-foreground hover:text-foreground"
          >
            Réinitialiser
          </button>
        </div>
      )}
    </div>
  );
}
