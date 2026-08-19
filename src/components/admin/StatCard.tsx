import type { ReactNode } from "react";

export function StatCard({
  label, value, hint, icon, accent,
}: { label: string; value: ReactNode; hint?: string; icon: ReactNode; accent?: string }) {
  return (
    <div className="rounded-2xl border border-border bg-card p-4 shadow-sm">
      <div className="flex items-center justify-between">
        <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">{label}</p>
        <div className={`h-9 w-9 rounded-xl flex items-center justify-center ${accent ?? "bg-primary/10 text-primary"}`}>
          {icon}
        </div>
      </div>
      <p className="mt-2 text-2xl font-bold">{value}</p>
      {hint && <p className="mt-1 text-[11px] text-muted-foreground">{hint}</p>}
    </div>
  );
}