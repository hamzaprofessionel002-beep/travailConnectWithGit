import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { ArrowLeft } from "lucide-react";
import { useAppStore } from "@/store/useAppStore";
import { useAuth } from "@/integrations/firebase/auth-context";
import { fetchRequestsForPro } from "@/integrations/firebase/services";
import { computeIda } from "@/lib/ida";
import { ArtisanHeader } from "@/components/pro/ArtisanHeader";
import {
  ProgressCard, ProfileHealthCard, VisibilityCard, RankingCard,
  OpportunitiesCard, SmartMissionsCard, BadgesCard, PortfolioCard,
  StreakCard, ReferralCard, BoostShopCard,
} from "@/components/pro/SuccessCards";
import { BoostProfile } from "@/components/pro/BoostProfile";

export const Route = createFileRoute("/pro/success")({
  component: SuccessCenter,
  head: () => ({
    meta: [
      { title: "Artisan Success Center — Travail Connect" },
      { name: "description", content: "Tableau de bord de développement professionnel : visibilité, réputation, opportunités, badges et missions." },
    ],
  }),
});

interface ProReq { id: string; category?: string; status?: string }

function SuccessCenter() {
  const { userRole, userName } = useAppStore();
  const auth = useAuth();
  const navigate = useNavigate();
  const profile = auth.profile;
  const [requests, setRequests] = useState<ProReq[]>([]);

  useEffect(() => {
    if (!auth.user || userRole !== "worker") return;
    let cancelled = false;
    (async () => {
      try {
        const r = await fetchRequestsForPro({ limit: 50 });
        if (!cancelled) setRequests(r as ProReq[]);
      } catch { /* ignore */ }
    })();
    return () => { cancelled = true; };
  }, [auth.user, userRole]);

  // Redirige les non-artisans vers /pro
  useEffect(() => {
    if (auth.ready && userRole !== "worker") {
      navigate({ to: "/pro", replace: true });
    }
  }, [auth.ready, userRole, navigate]);

  const ida = useMemo(() => computeIda({
    profile,
    reviewsCount: 0,
    averageRating: 0,
    responseRate: 0.5,
    weeklyActivity: Math.min(1, requests.length / 20),
    verified: Boolean((profile as unknown as { verified?: boolean })?.verified),
  }), [profile, requests.length]);

  const todayByCat = useMemo(() => {
    const map: Record<string, number> = {};
    requests.slice(0, 30).forEach((r) => {
      const k = r.category ?? "Autre";
      map[k] = (map[k] ?? 0) + 1;
    });
    return map;
  }, [requests]);

  return (
    <div className="pb-24 min-h-screen bg-background">
      <ArtisanHeader
        name={profile?.displayName ?? userName ?? "Artisan"}
        profession={profile?.profession ?? undefined}
        city={profile?.city ?? undefined}
        avatar={profile?.avatar ?? undefined}
        verified={Boolean((profile as unknown as { verified?: boolean })?.verified)}
        score={ida.score}
      />

      <div className="max-w-lg mx-auto px-4 -mt-10 space-y-3">
        <Link
          to="/pro"
          className="inline-flex items-center gap-1 text-xs text-primary-foreground/90 bg-foreground/10 backdrop-blur px-2 py-1 rounded-md mb-1"
        >
          <ArrowLeft size={12} /> Vue classique
        </Link>

        <ProgressCard profile={profile} score={ida.score} />
        <ProfileHealthCard profile={profile} score={ida.score} />
        <VisibilityCard score={ida.score} />
        <RankingCard
          position={Math.max(1, 50 - Math.floor(ida.score / 3))}
          total={124}
          category={profile?.category ?? "artisans"}
        />
        <OpportunitiesCard
          todayByCategory={todayByCat}
          weekStats={{ requestsReceived: requests.length, requestsViewed: Math.floor(requests.length * 0.6), newContacts: Math.floor(requests.length * 0.2) }}
        />
        <SmartMissionsCard profile={profile} />
        <BadgesCard verified={Boolean((profile as unknown as { verified?: boolean })?.verified)} score={ida.score} />
        <PortfolioCard profile={profile} />
        <StreakCard />
        <ReferralCard />
        <BoostShopCard />

        {/* Boosts payants — réutilise l'existant */}
        <BoostProfile />
      </div>
    </div>
  );
}
