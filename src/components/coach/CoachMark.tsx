/**
 * CoachMark — overlay discret d'aide contextuelle.
 *
 * - Spotlight léger autour de la cible (selector CSS, ex: [data-coach="search"]).
 * - Popover court avec titre + message + 3 boutons : Compris / Plus tard / Ne plus afficher.
 * - Backdrop semi-transparent cliquable pour fermer (= Plus tard).
 * - Non bloquant, animation douce.
 */
import { useEffect, useLayoutEffect, useState } from "react";
import { createPortal } from "react-dom";
import { markSeen } from "@/lib/coach";

interface Props {
  id: string;
  targetSelector: string;
  title: string;
  message: string;
  onClose: () => void;
}

type Rect = { top: number; left: number; width: number; height: number };

export function CoachMark({ id, targetSelector, title, message, onClose }: Props) {
  const [rect, setRect] = useState<Rect | null>(null);
  const [mounted, setMounted] = useState(false);

  useLayoutEffect(() => {
    function measure() {
      const el = document.querySelector(targetSelector) as HTMLElement | null;
      if (!el) { setRect(null); return; }
      const r = el.getBoundingClientRect();
      setRect({ top: r.top, left: r.left, width: r.width, height: r.height });
    }
    measure();
    setMounted(true);
    window.addEventListener("resize", measure);
    window.addEventListener("scroll", measure, true);
    return () => {
      window.removeEventListener("resize", measure);
      window.removeEventListener("scroll", measure, true);
    };
  }, [targetSelector]);

  useEffect(() => {
    function onKey(e: KeyboardEvent) { if (e.key === "Escape") onClose(); }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  if (!rect || typeof document === "undefined") return null;

  const pad = 8;
  const spot = {
    top: Math.max(rect.top - pad, 4),
    left: Math.max(rect.left - pad, 4),
    width: rect.width + pad * 2,
    height: rect.height + pad * 2,
  };

  // Popover placement: under the target if room, else above.
  const popoverTop = spot.top + spot.height + 10;
  const placeBelow = popoverTop + 160 < window.innerHeight;
  const popoverStyle: React.CSSProperties = placeBelow
    ? { top: popoverTop }
    : { top: Math.max(spot.top - 160, 12) };

  return createPortal(
    <div
      aria-live="polite"
      className="fixed inset-0 z-[100] pointer-events-none"
      style={{ opacity: mounted ? 1 : 0, transition: "opacity 220ms ease" }}
    >
      {/* Backdrop discret */}
      <button
        type="button"
        aria-label="Fermer l'aide"
        onClick={onClose}
        className="absolute inset-0 bg-foreground/30 backdrop-blur-[1px] pointer-events-auto"
      />
      {/* Spotlight (anneau lumineux) */}
      <div
        className="absolute rounded-2xl pointer-events-none"
        style={{
          top: spot.top, left: spot.left, width: spot.width, height: spot.height,
          boxShadow:
            "0 0 0 2px hsl(var(--primary) / 0.9), 0 0 0 9999px hsl(var(--background) / 0.55), 0 12px 40px -10px hsl(var(--primary) / 0.45)",
          transition: "all 240ms ease",
        }}
      />
      {/* Popover */}
      <div
        role="dialog"
        aria-label={title}
        className="absolute left-1/2 -translate-x-1/2 w-[min(92vw,360px)] pointer-events-auto rounded-2xl bg-card border border-border shadow-2xl p-4"
        style={popoverStyle}
      >
        <p className="text-sm font-semibold text-foreground">{title}</p>
        <p className="mt-1 text-xs text-muted-foreground leading-relaxed">{message}</p>
        <div className="mt-3 flex items-center justify-end gap-1.5">
          <button
            type="button"
            onClick={onClose}
            className="text-[11px] font-medium text-muted-foreground px-2.5 py-1.5 rounded-lg hover:bg-muted transition"
          >
            Plus tard
          </button>
          <button
            type="button"
            onClick={() => { markSeen(id); onClose(); }}
            className="text-[11px] font-medium text-muted-foreground px-2.5 py-1.5 rounded-lg hover:bg-muted transition"
          >
            Ne plus afficher
          </button>
          <button
            type="button"
            onClick={() => { markSeen(id); onClose(); }}
            className="text-[11px] font-semibold text-primary-foreground bg-primary px-3 py-1.5 rounded-lg hover:bg-primary/90 transition"
          >
            Compris
          </button>
        </div>
      </div>
    </div>,
    document.body,
  );
}
