/**
 * Floating "Return to Admin" button.
 * Visible on every public page when the connected user is an admin
 * and they are NOT already inside /admin.
 */
import { Link, useLocation } from "@tanstack/react-router";
import { ShieldCheck } from "lucide-react";
import { useAuth } from "@/integrations/firebase/auth-context";
import { isAdmin } from "@/lib/admin";

export function AdminReturnFab() {
  const { user, profile } = useAuth();
  const location = useLocation();
  if (!isAdmin(user, profile)) return null;
  if (location.pathname.startsWith("/admin")) return null;
  return (
    <Link
      to="/admin"
      className="fixed bottom-20 right-4 z-50 flex items-center gap-2 rounded-full bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground shadow-lg shadow-primary/30 hover:bg-primary/90 transition-all"
      aria-label="Retour au tableau de bord admin"
    >
      <ShieldCheck size={16} />
      <span className="hidden sm:inline">Dashboard Admin</span>
      <span className="sm:hidden">Admin</span>
    </Link>
  );
}
