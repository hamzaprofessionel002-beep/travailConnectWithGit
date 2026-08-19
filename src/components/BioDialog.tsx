/**
 * BioDialog — modale légère pour ajouter / modifier la bio du pro.
 * Enregistre dans Firestore via auth.updateUserProfile({ bio }).
 */
import { useState } from "react";
import { motion } from "framer-motion";
import { X, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/integrations/firebase/auth-context";
import { firebaseErrorToMessage } from "@/integrations/firebase/errors";

export function BioDialog({ initial, onClose }: { initial: string; onClose: () => void }) {
  const auth = useAuth();
  const [bio, setBio] = useState(initial);
  const [saving, setSaving] = useState(false);

  async function save() {
    setSaving(true);
    try {
      await auth.updateUserProfile({ bio: bio.trim() });
      toast.success(initial ? "Bio mise à jour" : "Bio ajoutée");
      onClose();
    } catch (err) {
      toast.error(firebaseErrorToMessage(err));
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="fixed inset-0 z-[60] bg-black/50 backdrop-blur-sm flex items-end sm:items-center justify-center sm:p-4" onClick={onClose}>
      <motion.div
        initial={{ y: 30, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        className="bg-card w-full sm:max-w-md rounded-t-3xl sm:rounded-3xl p-5"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-3">
          <h3 className="font-bold text-base">{initial ? "Modifier ma bio" : "Ajouter une bio"}</h3>
          <button onClick={onClose} className="size-8 rounded-full bg-secondary flex items-center justify-center" aria-label="Fermer">
            <X size={16} />
          </button>
        </div>
        <p className="text-xs text-muted-foreground mb-2">
          Présentez-vous, votre expertise et ce qui vous différencie.
        </p>
        <textarea
          value={bio}
          onChange={(e) => setBio(e.target.value)}
          placeholder="Ex. : 15 ans d'expérience en peinture décorative. Spécialiste des finitions haut de gamme..."
          maxLength={500}
          rows={6}
          className="w-full rounded-xl border border-border bg-background p-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 resize-none"
        />
        <p className="text-[10px] text-muted-foreground text-right mt-1">{bio.length}/500</p>
        <div className="grid grid-cols-2 gap-2 mt-3">
          <button onClick={onClose} className="h-11 rounded-xl bg-secondary text-secondary-foreground text-sm font-semibold">
            Annuler
          </button>
          <button
            onClick={save}
            disabled={saving || !bio.trim()}
            className="h-11 rounded-xl bg-primary text-primary-foreground text-sm font-semibold flex items-center justify-center gap-2 disabled:opacity-60"
          >
            {saving && <Loader2 size={14} className="animate-spin" />}
            Enregistrer
          </button>
        </div>
      </motion.div>
    </div>
  );
}
