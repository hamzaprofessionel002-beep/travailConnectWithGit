import { Outlet, Link, createRootRoute, useLocation } from "@tanstack/react-router";
import { useEffect } from "react";
import { BottomNav } from "@/components/BottomNav";
import { AdminReturnFab } from "@/components/AdminReturnFab";
import { Toaster } from "@/components/ui/sonner";
import { useAppStore } from "@/store/useAppStore";
import { AuthProvider, useAuth } from "@/integrations/firebase/auth-context";
import { AuthSync } from "@/components/AuthSync";
import { CoinBalance } from "@/components/coins/CoinBalance";
import { DailyRewardModal } from "@/components/coins/DailyRewardModal";
import { ThemeToggle, applyStoredTheme } from "@/components/ThemeToggle";
import { PageTransition } from "@/components/PageTransition";
import { AuthGate } from "@/components/AuthGate";
import { useGuestMode } from "@/lib/guestMode";
import { SplashScreen } from "@/components/SplashScreen";
import { DaggechAI } from "@/components/daggech/DaggechAI";
import { DaggechWakeListener } from "@/components/daggech/DaggechWakeListener";
import { useState } from "react";

import appCss from "../styles.css?url";

function NotFoundComponent() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-7xl font-bold text-foreground">404</h1>
        <h2 className="mt-4 text-xl font-semibold text-foreground">Page introuvable</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          La page que vous cherchez n'existe pas.
        </p>
        <div className="mt-6">
          <Link
            to="/"
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Retour à l'accueil
          </Link>
        </div>
      </div>
    </div>
  );
}

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1, viewport-fit=cover" },
      { title: "Travail Connect — Artisans & Entreprises en Tunisie" },
      { name: "description", content: "Trouvez des artisans et entreprises de services près de chez vous en Tunisie." },
      { name: "theme-color", content: "#1e2a52" },
    ],
    links: [
      { rel: "stylesheet", href: appCss },
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "manifest", href: "/manifest.json" },
      { rel: "icon", type: "image/png", sizes: "192x192", href: "/icons/icon-192.png" },
      { rel: "apple-touch-icon", href: "/icons/icon-192.png" },
      { rel: "stylesheet", href: "https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap" },
    ],
  }),
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
});

function RootComponent() {
  const location = useLocation();
  const language = useAppStore((s) => s.language);
  const isDetailPage = location.pathname.startsWith("/worker/") || location.pathname.startsWith("/company/");
  const isAdminPage = location.pathname.startsWith("/admin");

  useEffect(() => {
    if (typeof document === "undefined") return;
    const isRtl = language === "ar" || language === "ar_tn";
    document.documentElement.dir = isRtl ? "rtl" : "ltr";
    document.documentElement.lang = language === "ar_tn" ? "ar-TN" : language;
  }, [language]);

  useEffect(() => {
    applyStoredTheme();
  }, []);

  const [splashDone, setSplashDone] = useState(false);

  return (
    <AuthProvider>
      <AuthSync />
      <AuthGate />
      {!splashDone && <SplashScreen onDone={() => setSplashDone(true)} />}
      <RootChrome isDetailPage={isDetailPage} isAdminPage={isAdminPage} />
      <Toaster richColors closeButton position="top-center" />
    </AuthProvider>
  );
}

function RootChrome({ isDetailPage, isAdminPage }: { isDetailPage: boolean; isAdminPage: boolean }) {
  const { user } = useAuth();
  const guest = useGuestMode();
  const isAuthLike = !!user || guest;
  const showAppChrome = isAuthLike && !isAdminPage;
  return (
    <>
      {!isAdminPage && (
        <div className="fixed top-2 end-3 z-[60] safe-top flex items-center gap-2">
          <ThemeToggle />
          {user && <CoinBalance />}
        </div>
      )}
      <PageTransition>
        <Outlet />
      </PageTransition>
      {showAppChrome && user && <DailyRewardModal />}
      {showAppChrome && !isDetailPage && <BottomNav />}
      {showAppChrome && !isDetailPage && <DaggechAI />}
      {showAppChrome && <DaggechWakeListener />}
      {!isAdminPage && <AdminReturnFab />}
    </>
  );
}
