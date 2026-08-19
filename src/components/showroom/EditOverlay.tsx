/**
 * Bouton flottant Edit/Supprimer affiché sur les items utilisateur du showroom
 * (uniquement quand l'utilisateur a le droit d'éditer).
 */
import { useState } from "react";
import { Pencil, Trash2, MoreVertical, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { removeShowroomItem } from "@/lib/showroom-items";

export function EditOverlay({
  companyId,
  itemId,
  onEdit,
  position = "top-left",
}: {
  companyId: string;
  itemId: string;
  onEdit: () => void;
  position?: "top-left" | "top-right" | "bottom-right";
}) {
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);

  async function handleDelete(e: React.MouseEvent) {
    e.stopPropagation();
    if (!confirm("Supprimer cet élément ?")) return;
    setBusy(true);
    try {
      await removeShowroomItem(companyId, itemId);
      toast.success("Supprimé");
    } catch (err) {
      toast.error((err as Error).message);
    } finally {
      setBusy(false);
      setOpen(false);
    }
  }

  const pos =
    position === "top-right"
      ? "top-2 right-2"
      : position === "bottom-right"
        ? "bottom-2 right-2"
        : "top-2 left-2";

  return (
    <div className={`absolute ${pos} z-20 flex items-center gap-1`} onClick={(e) => e.stopPropagation()}>
      {!open ? (
        <button
          onClick={(e) => { e.stopPropagation(); setOpen(true); }}
          className="size-7 rounded-full bg-background/90 backdrop-blur flex items-center justify-center shadow-md active:scale-90 transition"
          aria-label="Actions"
        >
          <MoreVertical size={12} />
        </button>
      ) : (
        <>
          <button
            onClick={(e) => { e.stopPropagation(); setOpen(false); onEdit(); }}
            className="size-7 rounded-full bg-primary text-primary-foreground flex items-center justify-center shadow-md active:scale-90 transition"
            aria-label="Éditer"
          >
            <Pencil size={11} />
          </button>
          <button
            onClick={handleDelete}
            disabled={busy}
            className="size-7 rounded-full bg-destructive text-destructive-foreground flex items-center justify-center shadow-md active:scale-90 transition disabled:opacity-60"
            aria-label="Supprimer"
          >
            {busy ? <Loader2 size={11} className="animate-spin" /> : <Trash2 size={11} />}
          </button>
          <button
            onClick={(e) => { e.stopPropagation(); setOpen(false); }}
            className="size-7 rounded-full bg-secondary text-secondary-foreground flex items-center justify-center shadow-md text-[10px] font-bold"
            aria-label="Fermer"
          >
            ✕
          </button>
        </>
      )}
    </div>
  );
}
