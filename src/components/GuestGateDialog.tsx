/**
 * Friendly "Connexion requise" dialog — replaces the abrupt toast we
 * showed to guests trying to contact / favorite / book. Soft modal with
 * a single primary CTA towards login.
 */
import { Link } from "@tanstack/react-router";
import { LogIn, X, ShieldCheck } from "lucide-react";

export function GuestGateDialog({
  open,
  onClose,
  title = "Connexion requise",
  message = "Connectez-vous pour continuer et profiter de toutes les fonctionnalités.",
}: {
  open: boolean;
  onClose: () => void;
  title?: string;
  message?: string;
}) {
  if (!open) return null;
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={title}
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-foreground/40 backdrop-blur-sm animate-in fade-in"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md bg-card rounded-t-3xl sm:rounded-3xl p-6 shadow-2xl space-y-4 animate-in slide-in-from-bottom"
      >
        <div className="flex items-start justify-between">
          <div className="w-12 h-12 rounded-2xl bg-primary/10 flex items-center justify-center">
            <ShieldCheck className="text-primary" size={22} />
          </div>
          <button
            aria-label="Fermer"
            onClick={onClose}
            className="p-2 -m-2 rounded-full text-muted-foreground hover:text-foreground min-h-11 min-w-11 inline-flex items-center justify-center"
          >
            <X size={18} />
          </button>
        </div>
        <div>
          <h2 className="text-xl font-bold mb-1">{title}</h2>
          <p className="text-sm text-muted-foreground">{message}</p>
        </div>
        <div className="flex flex-col gap-2 pt-2">
          <Link
            to="/login"
            onClick={onClose}
            className="w-full rounded-2xl py-3 bg-primary text-primary-foreground font-semibold shadow-md active:scale-95 transition-transform inline-flex items-center justify-center gap-2"
          >
            <LogIn size={18} /> Se connecter
          </Link>
          <button
            onClick={onClose}
            className="w-full rounded-2xl py-3 text-muted-foreground font-medium active:scale-95 transition-transform"
          >
            Plus tard
          </button>
        </div>
      </div>
    </div>
  );
}
