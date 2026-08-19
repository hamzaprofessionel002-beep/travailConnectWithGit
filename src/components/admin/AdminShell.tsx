/**
 * Admin layout shell — sidebar + topbar + content area.
 * Used by the admin pathless layout route to wrap every /admin/* page.
 */
import { Link, useLocation } from "@tanstack/react-router";
import {
  LayoutDashboard, Users, Hammer, Building2, FileText, Inbox, Flag,
  MessageSquare, Bell, Settings, ScrollText, LogOut, Shield, Megaphone, Package,
  Ticket, Briefcase, ShoppingBag, Building,
} from "lucide-react";
import { useAuth } from "@/integrations/firebase/auth-context";
import { useNavigate } from "@tanstack/react-router";
import { toast } from "sonner";

type NavItem = { to: string; label: string; icon: typeof LayoutDashboard; exact?: boolean };
const NAV: NavItem[] = [
  { to: "/admin", label: "Dashboard", icon: LayoutDashboard, exact: true },
  { to: "/admin/users", label: "Utilisateurs", icon: Users },
  { to: "/admin/workers", label: "Artisans", icon: Hammer },
  { to: "/admin/companies", label: "Entreprises", icon: Building2 },
  { to: "/admin/products", label: "Catalogue", icon: Package },
  { to: "/admin/posts", label: "Publications", icon: FileText },
  { to: "/admin/requests", label: "Demandes", icon: Inbox },
  { to: "/admin/reports", label: "Signalements", icon: Flag },
  { to: "/admin/reviews", label: "Avis & Comm.", icon: MessageSquare },
  { to: "/admin/promotions", label: "Promotions", icon: Megaphone },
  { to: "/admin/promo-codes", label: "Codes promo", icon: Ticket },
  { to: "/admin/sponsored", label: "Pubs sponso", icon: Megaphone },
  { to: "/admin/tenders", label: "Appels d'offres", icon: Briefcase },
  { to: "/admin/orders", label: "Commandes COD", icon: ShoppingBag },
  { to: "/admin/architects", label: "Architectes", icon: Building },
  { to: "/admin/notifications", label: "Notifications", icon: Bell },
  { to: "/admin/settings", label: "Paramètres", icon: Settings },
  { to: "/admin/logs", label: "Logs sécurité", icon: ScrollText },
] as const;

export function AdminShell({ children }: { children: React.ReactNode }) {
  const location = useLocation();
  const { profile, logout } = useAuth();
  const navigate = useNavigate();

  async function handleLogout() {
    try {
      await logout();
      toast.success("Déconnecté");
      navigate({ to: "/login" });
    } catch (e) {
      toast.error((e as Error).message);
    }
  }

  const active = (to: string, exact?: boolean) =>
    exact ? location.pathname === to : location.pathname.startsWith(to);

  return (
    <div className="min-h-screen bg-muted/30 flex">
      <aside className="hidden md:flex w-64 shrink-0 flex-col border-r border-border bg-card">
        <div className="h-16 flex items-center gap-2 px-5 border-b border-border">
          <div className="h-9 w-9 rounded-xl bg-gradient-brand flex items-center justify-center">
            <Shield className="h-5 w-5 text-primary-foreground" />
          </div>
          <div>
            <p className="text-sm font-bold leading-tight">Admin Console</p>
            <p className="text-[10px] text-muted-foreground">Travail Connect</p>
          </div>
        </div>
        <nav className="flex-1 overflow-y-auto p-3 space-y-1">
          {NAV.map((item) => {
            const Icon = item.icon;
            const isActive = active(item.to, item.exact);
            return (
              <Link
                key={item.to}
                to={item.to}
                className={`flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                  isActive
                    ? "bg-primary text-primary-foreground"
                    : "text-foreground/70 hover:bg-muted hover:text-foreground"
                }`}
              >
                <Icon className="h-4 w-4" />
                {item.label}
              </Link>
            );
          })}
        </nav>
        <div className="p-3 border-t border-border">
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium text-destructive hover:bg-destructive/10"
          >
            <LogOut className="h-4 w-4" /> Déconnexion
          </button>
        </div>
      </aside>

      <div className="flex-1 flex flex-col min-w-0">
        <header className="sticky top-0 z-20 h-16 bg-card/80 backdrop-blur border-b border-border flex items-center justify-between px-4 md:px-6">
          <div className="md:hidden flex items-center gap-2">
            <div className="h-8 w-8 rounded-lg bg-gradient-brand flex items-center justify-center">
              <Shield className="h-4 w-4 text-primary-foreground" />
            </div>
            <span className="font-bold text-sm">Admin</span>
          </div>
          <div className="hidden md:block text-sm text-muted-foreground">
            Connecté en tant que <span className="font-semibold text-foreground">{profile?.displayName ?? profile?.email ?? "admin"}</span>
          </div>
          <Link
            to="/"
            className="text-xs px-3 py-1.5 rounded-lg border border-border hover:bg-muted transition-colors"
          >
            ← Retour à l'app
          </Link>
        </header>

        {/* Mobile nav strip */}
        <div className="md:hidden flex gap-1 overflow-x-auto px-3 py-2 border-b border-border bg-card">
          {NAV.map((item) => {
            const isActive = active(item.to, item.exact);
            return (
              <Link
                key={item.to}
                to={item.to}
                className={`shrink-0 px-3 py-1.5 rounded-full text-xs font-semibold ${
                  isActive ? "bg-primary text-primary-foreground" : "bg-muted text-foreground/70"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </div>

        <main className="flex-1 p-4 md:p-6">{children}</main>
      </div>
    </div>
  );
}