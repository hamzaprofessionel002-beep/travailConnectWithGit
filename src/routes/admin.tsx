/**
 * Admin pathless layout — guards every /admin/* route.
 *
 * Security model:
 *  1) Must be authenticated (Firebase Auth)
 *  2) Must have profile.role === "admin" in Firestore
 *     (bootstrap email auto-promotes itself the first time it logs in)
 *  3) Otherwise, redirected to /login
 */
import { createFileRoute, Outlet, useNavigate, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useAuth } from "@/integrations/firebase/auth-context";
import { ensureAdminRole, isAdmin, ADMIN_BOOTSTRAP_EMAIL } from "@/lib/admin";
import { AdminShell } from "@/components/admin/AdminShell";
import { Loader2, ShieldAlert } from "lucide-react";

export const Route = createFileRoute("/admin")({
  component: AdminLayout,
  head: () => ({ meta: [{ title: "Admin — Travail Connect" }] }),
});

function AdminLayout() {
  const { ready, user, profile } = useAuth();
  const navigate = useNavigate();
  const [bootstrapping, setBootstrapping] = useState(false);

  // Auto-promote bootstrap admin on first visit
  useEffect(() => {
    if (!ready || !user || !profile) return;
    const isBootstrap = (user.email ?? "").toLowerCase() === ADMIN_BOOTSTRAP_EMAIL;
    if (isBootstrap && profile.role !== "admin") {
      setBootstrapping(true);
      ensureAdminRole(user, profile).finally(() => setBootstrapping(false));
    }
  }, [ready, user, profile]);

  // Redirect unauthenticated users
  useEffect(() => {
    if (ready && !user) navigate({ to: "/login" });
  }, [ready, user, navigate]);

  if (!ready || bootstrapping) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Loader2 className="animate-spin text-primary" size={32} />
      </div>
    );
  }

  if (!user) return null;

  if (!isAdmin(user, profile)) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background px-4">
        <div className="max-w-md text-center space-y-4">
          <div className="mx-auto h-16 w-16 rounded-full bg-destructive/10 flex items-center justify-center">
            <ShieldAlert className="h-8 w-8 text-destructive" />
          </div>
          <h1 className="text-2xl font-bold">Accès refusé</h1>
          <p className="text-sm text-muted-foreground">
            Cette zone est réservée aux administrateurs. Votre compte ne possède pas les permissions requises.
          </p>
          <Link
            to="/"
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground"
          >
            Retour à l'accueil
          </Link>
        </div>
      </div>
    );
  }

  return (
    <AdminShell>
      <Outlet />
    </AdminShell>
  );
}