/**
 * Phase 6 — Mode "Urgence 24/7" : bandeau visible en haut de l'app
 * pour pousser une demande urgente prioritaire.
 */
import { Siren } from "lucide-react";
import { Link } from "@tanstack/react-router";

export function UrgencyMode() {
  return (
    <Link
      to="/requests"
      className="block bg-destructive text-destructive-foreground px-4 py-2 text-xs font-semibold flex items-center justify-center gap-2 animate-pulse"
    >
      <Siren className="h-4 w-4" />
      Mode Urgence 24/7 — besoin d'un artisan maintenant ?
    </Link>
  );
}