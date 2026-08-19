/**
 * FeatureHint — petit indicateur "?" posé à côté d'un titre/option.
 * - Cliquable : ouvre une bulle d'explication courte.
 * - Fermable (clic extérieur, ✕, Échap).
 * - Persistant : visible tout le temps (l'utilisateur peut l'ouvrir à tout moment).
 * - Respecte le flag global d'aide (isCoachDisabled) -> caché si désactivé.
 *
 * Usage:
 *   <FeatureHint id="home.search" label="Recherche intelligente"
 *     description="Tapez un métier ou un besoin en français, arabe ou dialecte tunisien." />
 */
import { useEffect, useId, useRef, useState } from "react";
import { HelpCircle, X } from "lucide-react";
import { isCoachDisabled } from "@/lib/coach";

interface Props {
  /** Identifiant stable (pour analytics éventuelle). */
  id: string;
  /** Titre court de la fonctionnalité. */
  label: string;
  /** Phrase d'explication (1–2 lignes). */
  description: string;
  /** Emoji ou pictogramme optionnel affiché dans la bulle. */
  emoji?: string;
  /** Couleur d'accent ("primary" par défaut). */
  tone?: "primary" | "muted";
  className?: string;
}

export function FeatureHint({ id, label, description, emoji, tone = "primary", className }: Props) {
  const [open, setOpen] = useState(false);
  const [disabled, setDisabled] = useState(false);
  const popId = useId();
  const wrapRef = useRef<HTMLSpanElement | null>(null);

  // Respecte le réglage global "Aide & découverte".
  useEffect(() => {
    setDisabled(isCoachDisabled());
    function onStorage() { setDisabled(isCoachDisabled()); }
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  // Fermer au clic extérieur / Échap.
  useEffect(() => {
    if (!open) return;
    function onDocClick(e: MouseEvent) {
      if (!wrapRef.current) return;
      if (!wrapRef.current.contains(e.target as Node)) setOpen(false);
    }
    function onKey(e: KeyboardEvent) { if (e.key === "Escape") setOpen(false); }
    document.addEventListener("mousedown", onDocClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDocClick);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  if (disabled) return null;

  const accent = tone === "primary"
    ? "text-primary bg-primary/10 hover:bg-primary/15"
    : "text-muted-foreground bg-muted hover:bg-muted/80";

  return (
    <span ref={wrapRef} className={`relative inline-flex items-center ${className ?? ""}`}>
      <button
        type="button"
        aria-label={`Aide : ${label}`}
        aria-expanded={open}
        aria-controls={popId}
        data-hint-id={id}
        onClick={(e) => { e.stopPropagation(); e.preventDefault(); setOpen((v) => !v); }}
        className={`inline-flex items-center justify-center w-5 h-5 rounded-full transition ${accent}`}
      >
        <HelpCircle size={12} strokeWidth={2.4} />
      </button>

      {open && (
        <span
          id={popId}
          role="dialog"
          aria-label={`Explication : ${label}`}
          style={{ maxWidth: "min(78vw, 260px)" }}
          className="absolute z-50 top-full mt-2 end-0 right-0 w-[min(78vw,260px)] rounded-xl bg-card border border-border shadow-lg p-3 animate-in fade-in zoom-in-95"
        >
          <span className="flex items-start gap-2">
            {emoji && <span aria-hidden="true" className="text-base leading-none mt-0.5">{emoji}</span>}
            <span className="flex-1 min-w-0">
              <span className="block text-[12px] font-semibold text-foreground">{label}</span>
              <span className="mt-0.5 block text-[11px] text-muted-foreground leading-relaxed">
                {description}
              </span>
            </span>
            <button
              type="button"
              aria-label="Fermer"
              onClick={(e) => { e.stopPropagation(); setOpen(false); }}
              className="text-muted-foreground hover:text-foreground transition shrink-0"
            >
              <X size={13} />
            </button>
          </span>
        </span>
      )}
    </span>
  );
}
