/**
 * Bottom sheet « Gagner des coins » — daily reward, rewarded ad, invite,
 * profile completion checklist. Uses vaul Drawer for a mobile-first feel.
 */
import { useEffect, useState } from "react";
import { Coins, Gift, Play, UserPlus, CheckCircle2, Sparkles, Flame, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Drawer, DrawerContent, DrawerHeader, DrawerTitle, DrawerDescription } from "@/components/ui/drawer";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/integrations/firebase/auth-context";
import { getCoinSnapshot, claimDailyReward, claimRewardedAd, EARN_AMOUNTS, DAILY_LIMITS, type CoinSnapshot } from "@/lib/coins";

interface Props {
  open: boolean;
  onClose: () => void;
  onChange?: () => void;
}

export function EarnCoinsSheet({ open, onClose, onChange }: Props) {
  const { user, profile } = useAuth();
  const [snap, setSnap] = useState<CoinSnapshot | null>(null);
  const [loading, setLoading] = useState<string | null>(null);

  const refresh = async () => {
    if (!user) return;
    setSnap(await getCoinSnapshot(user.uid));
  };

  useEffect(() => { if (open && user) void refresh(); /* eslint-disable-next-line */ }, [open, user?.uid]);

  const handleDaily = async () => {
    if (!user) return;
    setLoading("daily");
    const r = await claimDailyReward(user.uid);
    setLoading(null);
    if (r.awarded === 0) toast.info("Récompense quotidienne déjà réclamée ✨ Reviens demain !");
    else toast.success(`+${r.awarded} coins ! Série : ${r.streak} jour${r.streak > 1 ? "s" : ""} 🔥`);
    await refresh(); onChange?.();
  };

  const handleAd = async () => {
    if (!user) return;
    setLoading("ad");
    // Simulated ad delay — replace with real AdMob SDK callback later.
    await new Promise((r) => setTimeout(r, 1200));
    const r = await claimRewardedAd(user.uid);
    setLoading(null);
    if (!r.ok) toast.info(`Limite atteinte (${DAILY_LIMITS.rewarded_ad}/jour). Reviens demain.`);
    else toast.success(`+${r.awarded} coins ! Pubs restantes aujourd’hui : ${r.remaining}`);
    await refresh(); onChange?.();
  };

  const handleInvite = async () => {
    if (!user) return;
    const url = `${window.location.origin}/?ref=${user.uid}`;
    try {
      if (navigator.share) {
        await navigator.share({ title: "Travail Connect", text: "Rejoins-moi sur Travail Connect 🇹🇳", url });
      } else {
        await navigator.clipboard.writeText(url);
        toast.success("Lien copié ! Partage-le pour gagner +10 / +20 coins");
      }
    } catch { /* user cancel */ }
  };

  const profileComplete = !!(profile?.displayName && profile?.phone && profile?.city && profile?.avatar);

  return (
    <Drawer open={open} onOpenChange={(v) => !v && onClose()}>
      <DrawerContent className="max-h-[88vh]">
        <DrawerHeader className="text-start">
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-amber-400 to-orange-500 grid place-items-center text-white">
              <Coins size={20} />
            </div>
            <div>
              <DrawerTitle>Gagner des Travail Coins</DrawerTitle>
              <DrawerDescription>
                Solde : <span className="font-bold text-foreground">{snap?.balance ?? 0}</span> coins
                {snap?.dailyStreak ? <span className="ms-2 inline-flex items-center gap-1 text-orange-500"><Flame size={12} /> {snap.dailyStreak}j</span> : null}
              </DrawerDescription>
            </div>
          </div>
        </DrawerHeader>

        <div className="px-4 pb-6 space-y-2.5 overflow-y-auto">
          <EarnRow
            icon={<Gift size={18} />}
            color="from-violet-500 to-fuchsia-500"
            title="Récompense quotidienne"
            desc={`Jour ${(snap?.dailyStreak ?? 0) + 1} → +${((snap?.dailyStreak ?? 0) + 1) === 7 ? 10 : (snap?.dailyStreak ?? 0) + 1} coins`}
            cta="Réclamer"
            loading={loading === "daily"}
            onClick={handleDaily}
          />
          <EarnRow
            icon={<Play size={18} />}
            color="from-sky-500 to-blue-600"
            title="Regarder une publicité"
            desc={`+${EARN_AMOUNTS.rewarded_ad} coins · ${snap ? DAILY_LIMITS.rewarded_ad - snap.todayAdsWatched : DAILY_LIMITS.rewarded_ad}/${DAILY_LIMITS.rewarded_ad} restants`}
            cta="Regarder"
            loading={loading === "ad"}
            disabled={snap ? snap.todayAdsWatched >= DAILY_LIMITS.rewarded_ad : false}
            onClick={handleAd}
          />
          <EarnRow
            icon={<UserPlus size={18} />}
            color="from-emerald-500 to-green-600"
            title="Inviter un ami"
            desc={`+${EARN_AMOUNTS.invite_signup} à l’inscription, +${EARN_AMOUNTS.invite_confirmed} à la confirmation`}
            cta="Partager"
            onClick={handleInvite}
          />
          <EarnRow
            icon={<CheckCircle2 size={18} />}
            color="from-pink-500 to-rose-600"
            title="Compléter votre profil"
            desc={profileComplete ? "✅ Profil complet" : `+${EARN_AMOUNTS.profile_completed} coins — photo, bio, ville, tel`}
            cta={profileComplete ? "Fait" : "Compléter"}
            disabled={profileComplete}
            onClick={() => { onClose(); window.location.assign("/profile/edit"); }}
          />

          <div className="mt-3 p-3 rounded-xl bg-gradient-to-br from-indigo-500/10 to-purple-500/10 border border-indigo-500/20">
            <div className="flex items-center gap-2 text-xs font-semibold text-indigo-600">
              <Sparkles size={14} /> Que faire avec mes coins ?
            </div>
            <ul className="mt-1.5 text-[11px] text-muted-foreground space-y-0.5">
              <li>• Débloquer un profil pro : 3 coins</li>
              <li>• Voir un numéro de téléphone : 2 coins</li>
              <li>• Demande prioritaire : 5 coins</li>
              <li>• Booster mon profil (pros) : 10 coins</li>
            </ul>
          </div>
        </div>
      </DrawerContent>
    </Drawer>
  );
}

function EarnRow({
  icon, color, title, desc, cta, onClick, loading, disabled,
}: {
  icon: React.ReactNode; color: string; title: string; desc: string; cta: string;
  onClick: () => void; loading?: boolean; disabled?: boolean;
}) {
  return (
    <div className="flex items-center gap-3 p-3 rounded-2xl border bg-card">
      <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${color} grid place-items-center text-white shrink-0`}>
        {icon}
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-semibold leading-tight truncate">{title}</p>
        <p className="text-[11px] text-muted-foreground truncate">{desc}</p>
      </div>
      <Button size="sm" variant={disabled ? "secondary" : "default"} disabled={disabled || loading} onClick={onClick}>
        {loading ? <Loader2 size={14} className="animate-spin" /> : cta}
      </Button>
    </div>
  );
}
