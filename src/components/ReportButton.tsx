import { useState } from "react";
import { toast } from "sonner";
import { Flag, Loader2 } from "lucide-react";
import { REPORT_REASONS, submitReport, type ReportReason, type ReportTargetType } from "@/lib/reports";
import { useAuth } from "@/integrations/firebase/auth-context";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger,
} from "@/components/ui/dialog";

export function ReportButton({
  targetType,
  targetId,
  className,
  label = "Signaler",
}: {
  targetType: ReportTargetType;
  targetId: string;
  className?: string;
  label?: string;
}) {
  const auth = useAuth();
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState<ReportReason | "">("");
  const [details, setDetails] = useState("");
  const [busy, setBusy] = useState(false);

  async function send() {
    if (!reason) {
      toast.error("Choisissez une raison");
      return;
    }
    setBusy(true);
    try {
      const res = await submitReport({
        reporterId: auth.user?.uid ?? null,
        targetType,
        targetId,
        reason,
        details: details.trim(),
      });
      if (res.ok) {
        toast.success("Signalement envoyé. Merci.");
        setOpen(false);
        setReason("");
        setDetails("");
      } else {
        toast.error("Impossible d'envoyer le signalement");
      }
    } finally {
      setBusy(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <button
          type="button"
          className={
            className ??
            "inline-flex items-center gap-1.5 text-xs text-muted-foreground hover:text-destructive transition-colors"
          }
        >
          <Flag size={13} /> {label}
        </button>
      </DialogTrigger>
      <DialogContent className="max-w-sm">
        <DialogHeader>
          <DialogTitle>Signaler ce contenu</DialogTitle>
        </DialogHeader>
        <div className="space-y-3">
          <div className="space-y-1.5">
            {REPORT_REASONS.map((r) => (
              <label
                key={r.value}
                className={`flex items-center gap-2 p-2 rounded-lg border text-sm cursor-pointer transition-colors ${
                  reason === r.value ? "border-primary bg-primary/5" : "border-border"
                }`}
              >
                <input
                  type="radio"
                  name="reason"
                  value={r.value}
                  checked={reason === r.value}
                  onChange={() => setReason(r.value)}
                  className="accent-primary"
                />
                {r.label}
              </label>
            ))}
          </div>
          <textarea
            value={details}
            onChange={(e) => setDetails(e.target.value)}
            placeholder="Détails (optionnel)"
            rows={3}
            className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm"
          />
          <button
            onClick={send}
            disabled={busy || !reason}
            className="w-full px-4 py-2.5 rounded-xl bg-destructive text-destructive-foreground text-sm font-semibold disabled:opacity-60 flex items-center justify-center gap-2"
          >
            {busy ? <Loader2 size={14} className="animate-spin" /> : <Flag size={14} />}
            Envoyer le signalement
          </button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
