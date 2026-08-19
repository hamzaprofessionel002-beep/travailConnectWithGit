/**
 * Unified card primitive — same radius, padding, shadow and border across
 * quotes / requests / appointments / lists. Replaces hand-styled wrappers.
 */
import { forwardRef, type HTMLAttributes } from "react";
import { cn } from "@/lib/utils";

export const AppCard = forwardRef<HTMLDivElement, HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => (
    <article
      ref={ref}
      className={cn(
        "rounded-2xl p-4 bg-card border border-border shadow-sm space-y-3",
        "transition-transform active:scale-[0.99]",
        className,
      )}
      {...props}
    />
  ),
);
AppCard.displayName = "AppCard";
