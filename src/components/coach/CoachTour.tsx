/**
 * CoachTour — joue 1 seule étape par session, en respectant :
 *  - le flag global (désactivé)
 *  - les ids déjà vus / "ne plus afficher"
 *  - une session ne montre jamais plusieurs overlays.
 * Délai léger pour laisser la page se peindre.
 */
import { useEffect, useState } from "react";
import { CoachMark } from "./CoachMark";
import {
  isCoachDisabled, isSeen, markSessionShown, sessionAlreadyShown,
} from "@/lib/coach";

export interface CoachStep {
  id: string;
  targetSelector: string;
  title: string;
  message: string;
}

interface Props {
  steps: CoachStep[];
  delayMs?: number;
}

export function CoachTour({ steps, delayMs = 900 }: Props) {
  const [active, setActive] = useState<CoachStep | null>(null);

  useEffect(() => {
    if (isCoachDisabled() || sessionAlreadyShown()) return;
    const next = steps.find((s) => !isSeen(s.id));
    if (!next) return;
    const t = window.setTimeout(() => {
      const el = document.querySelector(next.targetSelector);
      if (!el) return;
      setActive(next);
      markSessionShown(next.id);
    }, delayMs);
    return () => window.clearTimeout(t);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (!active) return null;
  return (
    <CoachMark
      id={active.id}
      targetSelector={active.targetSelector}
      title={active.title}
      message={active.message}
      onClose={() => setActive(null)}
    />
  );
}
