/**
 * Phase 4 — Topbar admin avec :
 *  - palette de commandes (Ctrl+K) basée sur shadcn Command
 *  - toggle dark mode (persiste dans localStorage)
 *  - avatar admin
 */
import { useEffect, useState } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { Moon, Sun, Search } from "lucide-react";
import { CommandDialog, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command";
import { useAuth } from "@/integrations/firebase/auth-context";

const ROUTES = [
  { to: "/admin", label: "Dashboard" }, { to: "/admin/users", label: "Utilisateurs" },
  { to: "/admin/workers", label: "Artisans" }, { to: "/admin/companies", label: "Entreprises" },
  { to: "/admin/posts", label: "Publications" }, { to: "/admin/requests", label: "Demandes" },
  { to: "/admin/reports", label: "Signalements" }, { to: "/admin/reviews", label: "Avis" },
  { to: "/admin/promotions", label: "Promotions" }, { to: "/admin/notifications", label: "Notifications" },
  { to: "/admin/settings", label: "Paramètres" }, { to: "/admin/logs", label: "Logs sécurité" },
];

export function AdminTopbar() {
  const [open, setOpen] = useState(false);
  const [dark, setDark] = useState(() => typeof document !== "undefined" && document.documentElement.classList.contains("dark"));
  const navigate = useNavigate();
  const { profile } = useAuth();

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setOpen((v) => !v);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  function toggleDark() {
    const next = !dark;
    setDark(next);
    document.documentElement.classList.toggle("dark", next);
    try { localStorage.setItem("admin.theme", next ? "dark" : "light"); } catch { /* ignore */ }
  }

  return (
    <>
      <div className="flex items-center gap-2">
        <button
          onClick={() => setOpen(true)}
          className="inline-flex items-center gap-2 px-3 h-9 rounded-lg border border-border bg-card text-xs text-muted-foreground hover:bg-muted"
        >
          <Search className="h-3.5 w-3.5" /> Rechercher…
          <kbd className="ml-2 px-1.5 py-0.5 rounded bg-muted text-[10px] border">Ctrl+K</kbd>
        </button>
        <button onClick={toggleDark} className="h-9 w-9 inline-flex items-center justify-center rounded-lg border border-border hover:bg-muted" aria-label="Thème">
          {dark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
        </button>
        <div className="hidden md:flex items-center gap-2 ml-2">
          <div className="h-8 w-8 rounded-full bg-gradient-brand flex items-center justify-center text-primary-foreground text-xs font-bold">
            {(profile?.displayName ?? profile?.email ?? "A").charAt(0).toUpperCase()}
          </div>
        </div>
      </div>

      <CommandDialog open={open} onOpenChange={setOpen}>
        <CommandInput placeholder="Aller à…" />
        <CommandList>
          <CommandEmpty>Aucun résultat.</CommandEmpty>
          <CommandGroup heading="Navigation">
            {ROUTES.map((r) => (
              <CommandItem key={r.to} onSelect={() => { setOpen(false); navigate({ to: r.to }); }}>
                {r.label}
              </CommandItem>
            ))}
          </CommandGroup>
          <CommandGroup heading="Liens">
            <CommandItem onSelect={() => { setOpen(false); navigate({ to: "/" }); }}>Retour à l'app</CommandItem>
          </CommandGroup>
        </CommandList>
      </CommandDialog>
      <span className="hidden"><Link to="/admin">.</Link></span>
    </>
  );
}