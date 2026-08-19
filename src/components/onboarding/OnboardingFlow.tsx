import { Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import {
  User,
  Wrench,
  Building2,
  ChevronRight,
  ChevronLeft,
  ShieldCheck,
  BadgeCheck,
  Sparkles,
  TrendingUp,
  Users,
  ArrowRight,
  ArrowLeft,
} from "lucide-react";
import type { UserRole } from "@/integrations/firebase/auth-context";
import { useT, useIsRTL } from "@/i18n/useT";
import { setGuestMode } from "@/lib/guestMode";

type RoleDef = {
  value: UserRole;
  icon: typeof User;
  gradient: string;
  titleKey: "onboarding.roleClientTitle" | "onboarding.roleWorkerTitle" | "onboarding.roleCompanyTitle";
  shortKey: "onboarding.roleClientShort" | "onboarding.roleWorkerShort" | "onboarding.roleCompanyShort";
  descKey: "onboarding.roleClientDesc" | "onboarding.roleWorkerDesc" | "onboarding.roleCompanyDesc";
  perks: { icon: typeof Sparkles; key: string }[];
};

const ROLES: RoleDef[] = [
  {
    value: "client",
    icon: User,
    gradient: "from-sky-500 via-cyan-500 to-blue-600",
    titleKey: "onboarding.roleClientTitle",
    shortKey: "onboarding.roleClientShort",
    descKey: "onboarding.roleClientDesc",
    perks: [
      { icon: BadgeCheck, key: "onboarding.roleClientPerk1" },
      { icon: Sparkles, key: "onboarding.roleClientPerk2" },
    ],
  },
  {
    value: "worker",
    icon: Wrench,
    gradient: "from-amber-500 via-orange-500 to-rose-500",
    titleKey: "onboarding.roleWorkerTitle",
    shortKey: "onboarding.roleWorkerShort",
    descKey: "onboarding.roleWorkerDesc",
    perks: [
      { icon: TrendingUp, key: "onboarding.roleWorkerPerk1" },
      { icon: Users, key: "onboarding.roleWorkerPerk2" },
    ],
  },
  {
    value: "company",
    icon: Building2,
    gradient: "from-indigo-500 via-purple-500 to-fuchsia-600",
    titleKey: "onboarding.roleCompanyTitle",
    shortKey: "onboarding.roleCompanyShort",
    descKey: "onboarding.roleCompanyDesc",
    perks: [
      { icon: BadgeCheck, key: "onboarding.roleCompanyPerk1" },
      { icon: TrendingUp, key: "onboarding.roleCompanyPerk2" },
    ],
  },
];

export function OnboardingFlow() {
  const navigate = useNavigate();
  const t = useT();
  const isRTL = useIsRTL();
  const [index, setIndex] = useState(1);
  const role = ROLES[index];
  const Arrow = isRTL ? ArrowLeft : ArrowRight;

  const go = (dir: -1 | 1) => {
    setIndex((i) => (i + dir + ROLES.length) % ROLES.length);
  };

  const handleContinue = (mode: "signup" | "signin") => {
    navigate({ to: "/login", search: { mode, role: role.value } as never });
  };

  return (
    <div className="min-h-screen bg-background text-foreground relative overflow-hidden" dir={isRTL ? "rtl" : "ltr"}>
      <div className="pointer-events-none absolute inset-0 -z-10">
        <div className={`absolute -top-32 -left-20 h-72 w-72 rounded-full bg-gradient-to-br ${role.gradient} opacity-30 blur-3xl transition-all duration-700`} />
        <div className={`absolute top-40 -right-24 h-80 w-80 rounded-full bg-gradient-to-br ${role.gradient} opacity-20 blur-3xl transition-all duration-700`} />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_120%,hsl(var(--primary)/0.12),transparent_60%)]" />
      </div>

      <div className="max-w-lg mx-auto px-5 pt-10 pb-8 flex flex-col min-h-screen">
        <header className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-11 h-11 rounded-2xl bg-gradient-brand flex items-center justify-center tc-shadow-brand">
              <span className="text-primary-foreground font-extrabold text-sm tracking-tight">TC</span>
            </div>
            <div className="leading-tight">
              <p className="text-[15px] font-bold tracking-tight">Travail Connect</p>
              <p className="text-[10px] text-muted-foreground uppercase tracking-widest">{t("onboarding.brandTag" as never)}</p>
            </div>
          </div>
          <Link to="/language" className="text-[11px] text-muted-foreground underline-offset-2 hover:underline">
            FR · AR · EN
          </Link>
        </header>

        <section className="mt-7">
          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border border-border bg-card/60 backdrop-blur text-[10px] font-semibold text-muted-foreground">
            <Sparkles size={11} className="text-primary" />
            {t("onboarding.badge" as never)}
          </div>
          <h1 className="mt-3 text-[34px] leading-[1.05] font-extrabold tracking-tight">
            {t("onboarding.welcome" as never)}{" "}
            <span className="inline-block bg-gradient-brand bg-clip-text text-transparent">!</span>
          </h1>
          <p className="mt-2 text-sm text-muted-foreground leading-relaxed">
            {t("onboarding.intro" as never)}
          </p>
        </section>

        <section className="mt-6">
          <div className="flex items-center justify-between mb-2.5">
            <p className="text-[11px] font-bold uppercase tracking-widest text-muted-foreground">
              {t("onboarding.chooseProfile" as never)}
            </p>
            <div className="flex items-center gap-1">
              {ROLES.map((r, i) => (
                <button
                  key={r.value}
                  type="button"
                  aria-label={t(r.titleKey as never)}
                  onClick={() => setIndex(i)}
                  className={`h-1.5 rounded-full transition-all ${
                    i === index ? "w-6 bg-primary" : "w-1.5 bg-border"
                  }`}
                />
              ))}
            </div>
          </div>

          <div className="relative">
            <div
              key={role.value}
              className={`relative rounded-3xl p-5 bg-gradient-to-br ${role.gradient} text-white shadow-2xl animate-scale-in overflow-hidden`}
            >
              <div className="absolute inset-0 opacity-20 mix-blend-overlay bg-[radial-gradient(circle_at_20%_20%,white,transparent_55%)]" />
              <div className="absolute -bottom-10 -right-10 w-44 h-44 rounded-full bg-white/15 blur-2xl" />

              <div className="relative flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-14 h-14 rounded-2xl bg-white/20 backdrop-blur-md flex items-center justify-center ring-1 ring-white/30">
                    <role.icon size={28} strokeWidth={2.2} />
                  </div>
                  <div>
                    <p className="text-[10px] uppercase tracking-widest opacity-80">{t("onboarding.selectedProfile" as never)}</p>
                    <p className="text-xl font-extrabold leading-tight">{t(role.titleKey as never)}</p>
                    <p className="text-[11px] opacity-90">{t(role.shortKey as never)}</p>
                  </div>
                </div>
                {role.value === "worker" && (
                  <span className="text-[10px] font-bold uppercase tracking-wider bg-white/25 backdrop-blur px-2 py-1 rounded-full ring-1 ring-white/30">
                    {t("onboarding.recommended" as never)}
                  </span>
                )}
              </div>

              <p className="relative mt-4 text-sm leading-relaxed opacity-95">{t(role.descKey as never)}</p>

              <div className="relative mt-4 flex flex-wrap gap-2">
                {role.perks.map((p) => (
                  <span
                    key={p.key}
                    className="inline-flex items-center gap-1.5 text-[11px] font-semibold bg-white/15 backdrop-blur px-2.5 py-1 rounded-full ring-1 ring-white/20"
                  >
                    <p.icon size={12} /> {t(p.key as never)}
                  </span>
                ))}
              </div>
            </div>

            <button
              type="button"
              onClick={() => go(isRTL ? 1 : -1)}
              aria-label={t("onboarding.prev" as never)}
              className="absolute -left-2 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-card border border-border shadow-md flex items-center justify-center active:scale-90 transition"
            >
              <ChevronLeft size={18} />
            </button>
            <button
              type="button"
              onClick={() => go(isRTL ? -1 : 1)}
              aria-label={t("onboarding.next" as never)}
              className="absolute -right-2 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-card border border-border shadow-md flex items-center justify-center active:scale-90 transition"
            >
              <ChevronRight size={18} />
            </button>
          </div>

          <div className="mt-3 grid grid-cols-3 gap-2">
            {ROLES.map((r, i) => {
              const active = i === index;
              const Icon = r.icon;
              return (
                <button
                  key={r.value}
                  type="button"
                  onClick={() => setIndex(i)}
                  className={`group rounded-2xl border p-2.5 text-start transition-all ${
                    active
                      ? "border-primary bg-primary/5 shadow-sm"
                      : "border-border bg-card/60 hover:border-primary/40"
                  }`}
                >
                  <div className="flex items-center gap-1.5">
                    <div
                      className={`w-7 h-7 rounded-lg flex items-center justify-center bg-gradient-to-br ${r.gradient} text-white shadow-sm`}
                    >
                      <Icon size={14} />
                    </div>
                    {active && <BadgeCheck size={14} className="text-primary" />}
                  </div>
                  <p className="mt-1.5 text-[12px] font-bold leading-tight">{t(r.titleKey as never)}</p>
                  <p className="text-[10px] text-muted-foreground leading-tight line-clamp-1">{t(r.shortKey as never)}</p>
                </button>
              );
            })}
          </div>
        </section>

        <section className="mt-5 rounded-2xl border border-border bg-card/70 backdrop-blur p-3.5">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
              <ShieldCheck size={20} />
            </div>
            <div className="flex-1">
              <p className="text-[13px] font-bold leading-tight">{t("onboarding.trustTitle" as never)}</p>
              <p className="text-[11px] text-muted-foreground leading-snug mt-0.5">
                {t("onboarding.trustDesc" as never)}
              </p>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {(["onboarding.tagSecurity", "onboarding.tagVerification", "onboarding.tagQuality", "onboarding.tagProximity"] as const).map((k) => (
                  <span
                    key={k}
                    className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-secondary text-foreground/80"
                  >
                    {t(k as never)}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* CTA — "déjà un compte" en premier, puis "S'inscrire en tant que..." */}
        <div className="mt-auto pt-6 space-y-2">
          <button
            type="button"
            onClick={() => handleContinue("signin")}
            className="w-full h-11 rounded-2xl bg-secondary text-foreground font-semibold text-[13px] active:scale-[0.98] transition"
          >
            {t("onboarding.haveAccount" as never)}
          </button>
          <button
            type="button"
            onClick={() => handleContinue("signup")}
            className="group w-full h-14 rounded-2xl bg-gradient-brand text-primary-foreground font-bold tc-shadow-brand active:scale-[0.98] transition-all flex items-center justify-center gap-2 text-[15px]"
          >
            {t("onboarding.signupAs" as never)} {t(role.titleKey as never)}
            <Arrow size={18} className="group-hover:translate-x-0.5 transition-transform" />
          </button>
          <button
            type="button"
            onClick={() => {
              setGuestMode(true);
              navigate({ to: "/" });
            }}
            className="w-full h-10 rounded-xl text-[12px] font-medium text-muted-foreground hover:text-foreground underline underline-offset-4 decoration-dotted transition"
          >
            {t("onboarding.skipForNow" as never)}
          </button>
          <p className="text-[10px] text-center text-muted-foreground pt-1">
            {t("onboarding.legal" as never)}{" "}
            <a href="/terms" className="text-primary underline font-semibold">→</a>
          </p>
        </div>
      </div>
    </div>
  );
}
