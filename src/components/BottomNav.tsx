import { Link, useLocation } from "@tanstack/react-router";
import { Home, Heart, User, Briefcase, Building2, Wrench } from "lucide-react";
import { useT } from "@/i18n/useT";
import { useModules } from "@/hooks/useModules";

export function BottomNav() {
  const location = useLocation();
  const t = useT();
  const { isPro } = useModules();

  const fifth = isPro
    ? { to: "/pro" as const, icon: Wrench, key: "nav.pro" as const }
    : { to: "/favorites" as const, icon: Heart, key: "nav.favorites" as const };

  const items = [
    { to: "/" as const, icon: Home, key: "nav.home" as const },
    { to: "/browse" as const, icon: Briefcase, key: "nav.browse" as const },
    { to: "/entreprises" as const, icon: Building2, key: "nav.companies" as const },
    fifth,
    { to: "/profile" as const, icon: User, key: "nav.profile" as const },
  ];

  function isActive(to: string) {
    return to === "/"
      ? location.pathname === "/"
      : location.pathname === to || location.pathname.startsWith(to + "/");
  }

  return (
    <nav
      aria-label="Navigation principale"
      className="fixed bottom-0 left-0 right-0 z-40 bg-card border-t border-border safe-bottom"
    >
      <div className="flex items-center justify-around h-16 max-w-lg mx-auto px-2">
        {items.map((item) => {
          const Icon = item.icon;
          const active = isActive(item.to);
          return (
            <Link
              key={item.to}
              to={item.to}
              aria-current={active ? "page" : undefined}
              className={`flex flex-col items-center justify-center gap-0.5 flex-1 h-full min-h-11 transition-colors ${
                active ? "text-primary" : "text-muted-foreground"
              }`}
            >
              <Icon size={20} strokeWidth={active ? 2.5 : 1.8} />
              <span className="text-[10px] font-medium">{t(item.key)}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
