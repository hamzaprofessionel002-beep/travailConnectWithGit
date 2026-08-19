/**
 * Illustrated empty state with a CTA — replaces bare "rien à afficher"
 * messages on list pages.
 */
import type { LucideIcon } from "lucide-react";
import { Inbox } from "lucide-react";
import { Link } from "@tanstack/react-router";
import { cn } from "@/lib/utils";

export function EmptyState({
  icon: Icon = Inbox,
  title,
  description,
  ctaLabel,
  ctaTo,
  onCta,
  className,
}: {
  icon?: LucideIcon;
  title: string;
  description?: string;
  ctaLabel?: string;
  ctaTo?: string;
  onCta?: () => void;
  className?: string;
}) {
  return (
    <div className={cn("flex flex-col items-center justify-center text-center py-16 px-6", className)}>
      <div className="w-20 h-20 rounded-full bg-primary/10 flex items-center justify-center mb-4">
        <Icon className="text-primary" size={32} strokeWidth={1.6} />
      </div>
      <h2 className="text-lg font-semibold mb-1">{title}</h2>
      {description && (
        <p className="text-sm text-muted-foreground max-w-xs mb-5">{description}</p>
      )}
      {ctaLabel && ctaTo && (
        <Link
          to={ctaTo}
          className="rounded-2xl py-3 px-6 bg-primary text-primary-foreground font-semibold shadow-md active:scale-95 transition-transform"
        >
          {ctaLabel}
        </Link>
      )}
      {ctaLabel && onCta && !ctaTo && (
        <button
          onClick={onCta}
          className="rounded-2xl py-3 px-6 bg-primary text-primary-foreground font-semibold shadow-md active:scale-95 transition-transform"
        >
          {ctaLabel}
        </button>
      )}
    </div>
  );
}
