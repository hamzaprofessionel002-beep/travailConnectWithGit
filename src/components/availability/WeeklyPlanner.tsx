/**
 * Phase 2 — Planning hebdomadaire 7 jours × 2 créneaux (matin / après-midi).
 * Optionnel : utilisé en complément du statut rapide.
 */
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { getAvailability, setWeeklyPlanning, type WeeklyPlanning } from "@/lib/availability";
import { Button } from "@/components/ui/button";

const DAYS: { key: keyof WeeklyPlanning; label: string }[] = [
  { key: "mon", label: "Lun" }, { key: "tue", label: "Mar" }, { key: "wed", label: "Mer" },
  { key: "thu", label: "Jeu" }, { key: "fri", label: "Ven" }, { key: "sat", label: "Sam" },
  { key: "sun", label: "Dim" },
];

const EMPTY: WeeklyPlanning = {
  mon: { am: false, pm: false }, tue: { am: false, pm: false }, wed: { am: false, pm: false },
  thu: { am: false, pm: false }, fri: { am: false, pm: false }, sat: { am: false, pm: false },
  sun: { am: false, pm: false },
};

export function WeeklyPlanner({ workerId }: { workerId: string }) {
  const [planning, setPlanning] = useState<WeeklyPlanning>(EMPTY);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    getAvailability(workerId).then((a) => {
      if (a?.weekly) setPlanning(a.weekly);
      setLoading(false);
    });
  }, [workerId]);

  function toggle(day: keyof WeeklyPlanning, slot: "am" | "pm") {
    setPlanning((p) => ({ ...p, [day]: { ...p[day], [slot]: !p[day][slot] } }));
  }

  async function save() {
    setSaving(true);
    try {
      await setWeeklyPlanning(workerId, planning);
      toast.success("Planning enregistré");
    } catch (e) { toast.error((e as Error).message); }
    finally { setSaving(false); }
  }

  if (loading) return <div className="h-48 rounded-xl bg-muted animate-pulse" />;

  return (
    <div className="rounded-2xl border border-border p-4 bg-card">
      <h3 className="font-bold text-sm mb-3">Planning hebdomadaire</h3>
      <div className="grid grid-cols-8 gap-1 text-xs">
        <div />
        {DAYS.map((d) => <div key={d.key} className="text-center font-semibold">{d.label}</div>)}
        <div className="font-semibold py-1">AM</div>
        {DAYS.map((d) => (
          <button
            key={`am-${d.key}`}
            type="button"
            onClick={() => toggle(d.key, "am")}
            className={`h-9 rounded-md border ${planning[d.key].am ? "bg-emerald-500 border-emerald-600 text-white" : "bg-muted border-border"}`}
          />
        ))}
        <div className="font-semibold py-1">PM</div>
        {DAYS.map((d) => (
          <button
            key={`pm-${d.key}`}
            type="button"
            onClick={() => toggle(d.key, "pm")}
            className={`h-9 rounded-md border ${planning[d.key].pm ? "bg-emerald-500 border-emerald-600 text-white" : "bg-muted border-border"}`}
          />
        ))}
      </div>
      <Button className="w-full mt-3" onClick={save} disabled={saving}>
        {saving ? "Enregistrement…" : "Enregistrer"}
      </Button>
    </div>
  );
}