/**
 * Showroom Société — index, liste tous les showrooms disponibles.
 * Cards minimalistes, recherche par catégorie.
 */
import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { ArrowLeft, Star, BadgeCheck, Users, Search, Sparkles } from "lucide-react";
import { SHOWROOMS, type ShowroomCategory } from "@/lib/showroom-data";

const CATS: (ShowroomCategory | "Tous")[] = ["Tous", "Peinture", "Plomberie", "Électricité", "Climatisation", "Matériaux", "Outils", "Décoration"];

export const Route = createFileRoute("/showroom/")({
  component: ShowroomIndex,
});

function ShowroomIndex() {
  const [q, setQ] = useState("");
  const [cat, setCat] = useState<(typeof CATS)[number]>("Tous");
  const list = SHOWROOMS.filter((s) => (cat === "Tous" || s.category === cat) && s.name.toLowerCase().includes(q.toLowerCase()));

  return (
    <div className="min-h-screen bg-background pb-24">
      <header className="px-4 pt-4 flex items-center gap-3">
        <Link to="/" className="size-9 rounded-full bg-secondary flex items-center justify-center" aria-label="Retour"><ArrowLeft size={16} /></Link>
        <div>
          <h1 className="text-lg font-semibold leading-tight">Showroom Société</h1>
          <p className="text-[11px] text-muted-foreground flex items-center gap-1"><Sparkles size={11} className="text-primary" />Découvrez les sociétés partenaires</p>
        </div>
      </header>

      <div className="px-4 mt-3">
        <div className="relative">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Rechercher une société…" className="w-full h-10 pl-9 pr-3 rounded-xl bg-card border border-border text-sm placeholder:text-muted-foreground/70 focus:outline-none focus:ring-2 focus:ring-primary/30" />
        </div>
      </div>

      <div className="mt-3 px-4 flex gap-2 overflow-x-auto hide-scrollbar -mx-4 px-4">
        {CATS.map((c) => (
          <button key={c} onClick={() => setCat(c)} className={`shrink-0 h-8 px-3 rounded-full text-xs font-semibold border transition ${cat === c ? "bg-primary text-primary-foreground border-primary" : "bg-card text-foreground border-border"}`}>{c}</button>
        ))}
      </div>

      <div className="px-4 mt-4 space-y-3">
        {list.map((s) => (
          <Link key={s.id} to="/showroom/$showroomId" params={{ showroomId: s.id }} className="block rounded-2xl overflow-hidden tc-shadow-card bg-card active:scale-[0.99] transition">
            <div className="relative h-24">
              <img loading="lazy" src={s.cover} alt="" className="absolute inset-0 w-full h-full object-cover" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/55 to-transparent" />
              <span className="absolute top-2 left-2 text-[10px] font-bold px-2 py-0.5 rounded-full bg-background/90 text-foreground">{s.category}</span>
            </div>
            <div className="p-3 flex items-center gap-3 -mt-6 relative">
              <img src={s.logo} alt={s.name} className="size-12 rounded-xl object-cover ring-2 ring-card" />
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold flex items-center gap-1 truncate">{s.name}{s.verified && <BadgeCheck size={13} className="text-tc-verified shrink-0" />}</p>
                <div className="flex items-center gap-3 text-[11px] text-muted-foreground mt-0.5">
                  <span className="flex items-center gap-0.5"><Star size={11} className="fill-tc-yellow text-tc-yellow" />{s.rating.toFixed(1)}</span>
                  <span className="flex items-center gap-0.5"><Users size={11} />{(s.followers / 1000).toFixed(1)}k</span>
                </div>
              </div>
            </div>
          </Link>
        ))}
        {list.length === 0 && <p className="text-center text-sm text-muted-foreground py-10">Aucun showroom trouvé.</p>}
      </div>
    </div>
  );
}
