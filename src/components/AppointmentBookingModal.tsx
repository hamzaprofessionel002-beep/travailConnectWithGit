/**
 * Booking modal — un client planifie un rendez-vous avec un artisan/entreprise.
 * Crée un document `appointments` lié au pro courant + notifie le pro.
 */
import { useState } from "react";
import { X, CalendarPlus, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useAuth } from "@/integrations/firebase/auth-context";
import { createAppointment } from "@/integrations/firebase/services";
import { createNotification } from "@/integrations/firebase/notifications";
import { firebaseErrorToMessage } from "@/integrations/firebase/errors";

interface Props {
  proId: string;
  proName: string;
  proType: "worker" | "company";
  onClose: () => void;
  onBooked?: () => void;
}

export function AppointmentBookingModal({ proId, proName, proType, onClose, onBooked }: Props) {
  const auth = useAuth();
  const defaultIso = (() => {
    const d = new Date(Date.now() + 24 * 60 * 60 * 1000);
    d.setMinutes(0);
    return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
  })();
  const [date, setDate] = useState(defaultIso);
  const [description, setDescription] = useState("");
  const [address, setAddress] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit() {
    if (!auth.user) return toast.error("Connexion requise");
    const ts = new Date(date).getTime();
    if (!ts || isNaN(ts)) return toast.error("Date invalide");
    if (ts < Date.now()) return toast.error("Choisissez une date future");
    setBusy(true);
    try {
      const apptId = await createAppointment({
        proId,
        proType,
        proName,
        clientId: auth.user.uid,
        clientName: auth.profile?.displayName ?? null,
        clientPhone: auth.profile?.phone ?? null,
        description: description || null,
        address: address || null,
        scheduledAt: ts,
      });
      await createNotification({
        userId: proId,
        type: "system",
        icon: "📅",
        title: "Nouveau rendez-vous",
        message: `${auth.profile?.displayName ?? "Un client"} a planifié un RDV le ${new Date(ts).toLocaleString("fr-FR")}`,
        urgent: false,
        link: "/appointments",
        meta: { appointmentId: apptId },
      }).catch(() => {});
      toast.success("Rendez-vous planifié", {
        description: `Avec ${proName} · ${new Date(ts).toLocaleString("fr-FR")}`,
      });
      onBooked?.();
      onClose();
    } catch (e) {
      toast.error(firebaseErrorToMessage(e));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-foreground/40 backdrop-blur-sm" onClick={onClose}>
      <div className="w-full max-w-lg bg-card rounded-t-2xl p-5 pb-8 animate-in slide-in-from-bottom" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-semibold flex items-center gap-2"><CalendarPlus size={18} /> Prendre rendez-vous</h3>
          <button onClick={onClose} className="p-1 rounded-full hover:bg-secondary" aria-label="Fermer"><X size={20} /></button>
        </div>
        <p className="text-xs text-muted-foreground mb-3">Avec <strong>{proName}</strong></p>
        <div className="space-y-3">
          <div>
            <label className="text-xs font-semibold mb-1 block">Date & heure</label>
            <Input type="datetime-local" value={date} onChange={(e) => setDate(e.target.value)} />
          </div>
          <div>
            <label className="text-xs font-semibold mb-1 block">Description (facultatif)</label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Objet du rendez-vous…"
              maxLength={500}
              className="w-full h-20 p-3 rounded-xl border border-input bg-background text-sm resize-none"
            />
          </div>
          <div>
            <label className="text-xs font-semibold mb-1 block">Adresse (facultatif)</label>
            <Input value={address} onChange={(e) => setAddress(e.target.value)} placeholder="Lieu du RDV" />
          </div>
          <Button className="w-full gap-2" onClick={submit} disabled={busy}>
            {busy ? <Loader2 size={16} className="animate-spin" /> : <CalendarPlus size={16} />} Confirmer
          </Button>
        </div>
      </div>
    </div>
  );
}
