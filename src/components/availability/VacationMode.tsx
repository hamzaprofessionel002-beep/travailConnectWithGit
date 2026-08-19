/**
 * Phase 2 — Mode vacances : masque l'artisan jusqu'à la date choisie.
 * Le cron `dailyAvailabilityCheck` restaure auto en "to_confirm".
 */
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Plane, X } from "lucide-react";
import { getAvailability, setVacation } from "@/lib/availability";
import { Button } from "@/components/ui/button";

export function VacationMode({ workerId }: { workerId: string }) {
  const [until, setUntil] = useState("");
  const [active, setActive] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    getAvailability(workerId).then((a) => {
      if (a?.status === "vacation" && a.vacationUntil) {
        setActive(true);
        setUntil(new Date(a.vacationUntil.toMillis()).toISOString().slice(0, 10));
      }
    });
  }, [workerId]);

  async function enable() {
    if (!until) { toast.error("Choisissez une date de retour"); return; }
    setSaving(true);
    try {
      await setVacation(workerId, new Date(until + "T23:59:59"));
      setActive(true);
      toast.success("Mode vacances activé");
    } catch (e) { toast.error((e as Error).message); }
    finally { setSaving(false); }
  }

  async function disable() {
    setSaving(true);
    try {
      await setVacation(workerId, null);
      setActive(false); setUntil("");
      toast.success("Mode vacances désactivé");
    } catch (e) { toast.error((e as Error).message); }
    finally { setSaving(false); }
  }

  return (
    <div className="rounded-2xl border border-border p-4 bg-card">
      <div className="flex items-center gap-2 mb-3">
        <Plane className="h-4 w-4 text-sky-600" />
        <h3 className="font-bold text-sm">Mode vacances</h3>
      </div>
      {active ? (
        <div className="flex items-center justify-between">
          <p className="text-xs">Jusqu'au <span className="font-semibold">{until}</span></p>
          <Button size="sm" variant="outline" onClick={disable} disabled={saving}>
            <X className="h-3 w-3 mr-1" /> Désactiver
          </Button>
        </div>
      ) : (
        <div className="flex gap-2">
          <input
            type="date"
            value={until}
            min={new Date().toISOString().slice(0, 10)}
            onChange={(e) => setUntil(e.target.value)}
            className="flex-1 h-9 px-2 rounded-lg border border-input text-sm"
          />
          <Button size="sm" onClick={enable} disabled={saving}>Activer</Button>
        </div>
      )}
    </div>
  );
}