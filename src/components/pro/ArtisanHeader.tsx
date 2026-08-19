import { Settings, ShieldCheck } from "lucide-react";
import { Link } from "@tanstack/react-router";
import { IdaGauge } from "./IdaGauge";
import { levelForIda } from "@/lib/ida";

interface Props {
  name: string;
  profession?: string;
  city?: string;
  avatar?: string;
  verified?: boolean;
  score: number;
}

export function ArtisanHeader({ name, profession, city, avatar, verified, score }: Props) {
  const lvl = levelForIda(score);
  return (
    <div className="bg-gradient-brand text-primary-foreground px-4 pt-10 pb-16 tc-shadow-brand">
      <div className="max-w-lg mx-auto">
        <div className="flex items-start gap-4">
          <img
            src={avatar ?? `https://api.dicebear.com/9.x/personas/svg?seed=${encodeURIComponent(name)}`}
            alt={name}
            className="w-16 h-16 rounded-2xl object-cover border-2 border-primary-foreground/30 bg-primary-foreground/20"
          />
          <div className="flex-1 min-w-0">
            <h1 className="text-lg font-bold truncate">{name}</h1>
            <p className="text-xs opacity-90 truncate">{profession || "Artisan"} · {city || "Tunisie"}</p>
            <div className="flex items-center gap-1.5 mt-2 flex-wrap">
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-primary-foreground/20 text-[10px] font-bold">
                {lvl.emoji} {lvl.name}
              </span>
              {verified && (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-emerald-500/30 text-[10px] font-bold">
                  <ShieldCheck size={11} /> Vérifié
                </span>
              )}
            </div>
          </div>
          <Link
            to="/profile/edit"
            className="p-2 rounded-lg bg-primary-foreground/15 active:scale-95"
            aria-label="Paramètres"
          >
            <Settings size={18} />
          </Link>
        </div>

        <div className="mt-5 flex items-center gap-4 bg-primary-foreground/10 rounded-2xl p-3">
          <IdaGauge score={score} size={92} />
          <div className="flex-1 text-primary-foreground">
            <p className="text-xs opacity-90 font-semibold uppercase tracking-wide">Indice de développement</p>
            <p className="text-[11px] opacity-80 mt-1">
              Votre score reflète la qualité, l'activité et la confiance de votre profil.
            </p>
            {lvl.next && (
              <p className="text-[11px] mt-1 font-semibold">
                {lvl.next.needed - score} pts → {lvl.next.name}
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
