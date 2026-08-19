/**
 * Locked profile card — shown for non-free results in the search list.
 * Blurred avatar, masked name (e.g. "Moh*** Elec***"), CTA to unlock with coins.
 */
import { Lock, Coins, MapPin, Star } from "lucide-react";
import { toast } from "sonner";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/integrations/firebase/auth-context";
import { unlockProfile, COIN_PRICES } from "@/lib/coins";

interface MaskedItem {
  id: string;
  name: string;
  subtitle?: string;
  city?: string;
  rating?: number;
  avatar?: string;
}

function mask(input: string | undefined | null): string {
  if (!input || typeof input !== "string") return "***";
  return input
    .split(/\s+/)
    .filter(Boolean)
    .map((part) => (part.length <= 3 ? (part[0] ?? "") + "***" : part.slice(0, 3) + "***"))
    .join(" ");
}

export function LockedProfileCard({ item, onUnlocked }: { item: MaskedItem; onUnlocked?: (id: string) => void }) {
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);

  const handleUnlock = async () => {
    if (!user) { toast.info("Connectez-vous pour utiliser vos coins"); return; }
    setLoading(true);
    const r = await unlockProfile(user.uid, item.id);
    setLoading(false);
    if (r.ok) {
      toast.success(`Profil débloqué ! (-${COIN_PRICES.unlock_profile} coins)`);
      onUnlocked?.(item.id);
    } else if (r.reason === "insufficient") {
      toast.error("Pas assez de coins. Gagnez-en gratuitement 🎁");
    } else {
      toast.error("Action indisponible (mode hors-ligne)");
    }
  };

  return (
    <div className="relative bg-card rounded-xl tc-shadow-card overflow-hidden">
      <div className="p-3 flex gap-3">
        <div className="relative shrink-0">
          <img
            src={item.avatar ?? `https://api.dicebear.com/9.x/personas/svg?seed=${item.id}`}
            alt=""
            aria-hidden
            className="w-16 h-16 rounded-xl bg-secondary object-cover blur-md select-none pointer-events-none"
            loading="lazy"
          />
          <div className="absolute inset-0 bg-black/30 rounded-xl grid place-items-center">
            <Lock size={18} className="text-white drop-shadow" />
          </div>
        </div>
        <div className="flex-1 min-w-0">
          <h3 className="font-semibold text-sm truncate">{mask(item.name)}</h3>
          {item.subtitle ? (
            <p className="text-xs text-muted-foreground truncate">{mask(item.subtitle)}</p>
          ) : null}
          <div className="flex items-center gap-3 mt-1.5">
            {typeof item.rating === "number" && (
              <span className="flex items-center gap-0.5 text-xs">
                <Star size={12} className="fill-tc-yellow text-tc-yellow" />
                <span className="font-medium">{item.rating.toFixed(1)}</span>
              </span>
            )}
            {item.city && (
              <span className="flex items-center gap-0.5 text-xs text-muted-foreground">
                <MapPin size={11} />
                {item.city}
              </span>
            )}
          </div>
          <Button
            size="sm"
            onClick={handleUnlock}
            disabled={loading}
            className="mt-2 h-8 w-full bg-gradient-to-r from-amber-400 to-orange-500 hover:opacity-90 text-white font-bold"
          >
            <Coins size={14} />
            Débloquer · {COIN_PRICES.unlock_profile} coins
          </Button>
        </div>
      </div>
    </div>
  );
}
