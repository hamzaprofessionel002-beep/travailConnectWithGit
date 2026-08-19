/**
 * Standardized sticky page header — blur background, bottom border,
 * 60dp height, consistent typography. Use on every internal page.
 */
import { Link } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";
import { useT } from "@/i18n/useT";
import type { ReactNode } from "react";

export function PageHeader({
  title,
  subtitle,
  back = "/profile",
  right,
}: {
  title: string;
  subtitle?: string;
  back?: string | false;
  right?: ReactNode;
}) {
  const t = useT();
  return (
    <header className="sticky top-0 z-30 backdrop-blur-xl bg-card/85 border-b border-border">
      <div className="max-w-lg mx-auto flex items-center gap-3 px-4 h-[60px]">
        {back !== false && (
          <Link
            to={back}
            aria-label={t("common.back" as never) || "Retour"}
            className="-ms-2 p-2 rounded-full active:scale-95 transition-transform min-h-11 min-w-11 inline-flex items-center justify-center text-foreground"
          >
            <ArrowLeft size={20} className="rtl:rotate-180" />
          </Link>
        )}
        <div className="flex-1 min-w-0">
          <h1 className="text-xl font-bold truncate leading-tight">{title}</h1>
          {subtitle && (
            <p className="text-xs text-muted-foreground truncate">{subtitle}</p>
          )}
        </div>
        {right}
      </div>
    </header>
  );
}
