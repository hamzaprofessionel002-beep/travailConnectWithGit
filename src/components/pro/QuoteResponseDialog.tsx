/**
 * Dialog for a Pro to send a structured response to a quote request:
 * amount (TND), delay (days), conditions, optional message.
 */
import { useEffect, useState } from "react";
import { X, Send, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { respondToQuote } from "@/integrations/firebase/services";
import { firebaseErrorToMessage } from "@/integrations/firebase/errors";
import { createNotification } from "@/integrations/firebase/notifications";

interface Props {
  quoteId: string;
  clientId?: string | null;
  clientName?: string | null;
  proName: string;
  onClose: () => void;
  onSent?: () => void;
}

export function QuoteResponseDialog({
  quoteId,
  clientId,
  clientName,
  proName,
  onClose,
  onSent,
}: Props) {
  const [amount, setAmount] = useState("");
  const [delayDays, setDelayDays] = useState("");
  const [conditions, setConditions] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [keyboardInset, setKeyboardInset] = useState(0);

  useEffect(() => {
    const viewport = window.visualViewport;

    const updateKeyboardInset = () => {
      if (!viewport) {
        setKeyboardInset(0);
        return;
      }

      const inset = Math.max(0, window.innerHeight - viewport.height - viewport.offsetTop);
      setKeyboardInset(inset > 80 ? Math.ceil(inset) : 0);
    };

    updateKeyboardInset();
    viewport?.addEventListener("resize", updateKeyboardInset);
    viewport?.addEventListener("scroll", updateKeyboardInset);
    window.addEventListener("resize", updateKeyboardInset);

    return () => {
      viewport?.removeEventListener("resize", updateKeyboardInset);
      viewport?.removeEventListener("scroll", updateKeyboardInset);
      window.removeEventListener("resize", updateKeyboardInset);
    };
  }, []);

  function keepFieldVisible(el: HTMLElement) {
    setTimeout(() => el.scrollIntoView({ block: "center", behavior: "smooth" }), 120);
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const amt = Number(amount);
    const days = Number(delayDays);
    if (!amt || amt <= 0) return toast.error("Montant invalide");
    if (!days || days <= 0) return toast.error("Délai invalide");
    setBusy(true);
    try {
      await respondToQuote(quoteId, {
        amount: amt,
        delayDays: days,
        conditions: conditions.trim() || undefined,
        message: message.trim() || undefined,
      });
      if (clientId) {
        try {
          await createNotification({
            userId: clientId,
            type: "quote",
            icon: "💰",
            title: "Devis reçu",
            message: `${proName} vous propose ${amt} TND sous ${days} jours`,
            urgent: false,
            link: "/quotes",
            meta: { quoteId },
          });
        } catch (e) {
          console.warn("notify client failed", e);
        }
      }
      toast.success("Devis structuré envoyé avec succès", {
        description: `${clientName ?? "Le client"} recevra votre réponse.`,
        duration: 4500,
      });
      onSent?.();
      onClose();
    } catch (err) {
      toast.error(firebaseErrorToMessage(err));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-foreground/40 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg bg-card rounded-t-2xl max-h-[92dvh] flex flex-col animate-in slide-in-from-bottom"
        style={{ transform: keyboardInset ? `translateY(-${keyboardInset}px)` : undefined }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between p-5 pb-3 shrink-0">
          <h3 className="font-semibold">Envoyer un devis structuré</h3>
          <button
            onClick={onClose}
            className="p-1 rounded-full hover:bg-secondary"
            aria-label="Fermer"
          >
            <X size={20} />
          </button>
        </div>
        <form onSubmit={submit} className="flex-1 flex flex-col min-h-0">
          <div className="flex-1 overflow-y-auto px-5 space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label htmlFor="qrd-amount" className="text-xs">
                  Montant (TND)
                </Label>
                <Input
                  id="qrd-amount"
                  type="number"
                  inputMode="decimal"
                  min="1"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  onFocus={(e) => keepFieldVisible(e.currentTarget)}
                  placeholder="350"
                  required
                />
              </div>
              <div>
                <Label htmlFor="qrd-delay" className="text-xs">
                  Délai (jours)
                </Label>
                <Input
                  id="qrd-delay"
                  type="number"
                  inputMode="numeric"
                  min="1"
                  value={delayDays}
                  onChange={(e) => setDelayDays(e.target.value)}
                  onFocus={(e) => keepFieldVisible(e.currentTarget)}
                  placeholder="3"
                  required
                />
              </div>
            </div>
            <div>
              <Label htmlFor="qrd-cond" className="text-xs">
                Conditions (optionnel)
              </Label>
              <textarea
                id="qrd-cond"
                value={conditions}
                onChange={(e) => setConditions(e.target.value)}
                onFocus={(e) => keepFieldVisible(e.currentTarget)}
                maxLength={500}
                placeholder="Acompte 30%, matériaux non inclus, garantie 6 mois..."
                className="w-full h-20 p-3 rounded-md border border-input bg-background text-sm resize-none focus:outline-none focus:ring-1 focus:ring-ring"
              />
            </div>
            <div>
              <Label htmlFor="qrd-msg" className="text-xs">
                Message (optionnel)
              </Label>
              <textarea
                id="qrd-msg"
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                onFocus={(e) => keepFieldVisible(e.currentTarget)}
                maxLength={500}
                placeholder="Bonjour, je peux intervenir mercredi matin..."
                className="w-full h-20 p-3 rounded-md border border-input bg-background text-sm resize-none focus:outline-none focus:ring-1 focus:ring-ring"
              />
            </div>
          </div>
          <div
            className="shrink-0 sticky bottom-0 p-5 pt-3 border-t border-border bg-card shadow-lg"
            style={{ paddingBottom: "calc(env(safe-area-inset-bottom) + 1rem)" }}
          >
            <Button type="submit" disabled={busy} className="w-full gap-2">
              {busy ? <Loader2 size={16} className="animate-spin" /> : <Send size={16} />}
              Envoyer le devis
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
