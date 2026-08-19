/**
 * DailyRewardModal — popup automatique à la connexion si le daily est claimable.
 * Streak 1→7, jour 7 = 10 coins (récompense bonus).
 */
import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Coins, Flame, X, Sparkles } from "lucide-react";
import { useAuth } from "@/integrations/firebase/auth-context";
import { claimDailyReward, getCoinSnapshot } from "@/lib/coins";
import { toast } from "sonner";

const STORAGE_KEY = "tc:dailyShownAt";

export function DailyRewardModal() {
  const { user } = useAuth();
  const [open, setOpen] = useState(false);
  const [streak, setStreak] = useState(0);
  const [awarded, setAwarded] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!user) return;
    const lastShown = Number(localStorage.getItem(STORAGE_KEY) ?? "0");
    const day = 24 * 3600 * 1000;
    if (Date.now() - lastShown < day - 60_000) return;
    (async () => {
      const snap = await getCoinSnapshot(user.uid);
      const sinceLast = Date.now() - (snap.lastDailyMs ?? 0);
      if (sinceLast >= day - 60_000) {
        setStreak(snap.dailyStreak);
        setOpen(true);
      }
    })().catch(() => {});
  }, [user?.uid]);

  function close() {
    setOpen(false);
    localStorage.setItem(STORAGE_KEY, String(Date.now()));
  }

  async function claim() {
    if (!user || loading) return;
    setLoading(true);
    try {
      const res = await claimDailyReward(user.uid);
      setAwarded(res.awarded);
      setStreak(res.streak);
      toast.success(`+${res.awarded} TC Coins gagnés !`);
      setTimeout(close, 1800);
    } catch {
      toast.error("Impossible de récupérer la récompense");
    } finally {
      setLoading(false);
    }
  }

  const nextStreak = Math.min(streak + 1, 7);
  const amount = nextStreak === 7 ? 10 : nextStreak;

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-sm px-4"
          onClick={close}
        >
          <motion.div
            initial={{ scale: 0.85, y: 30 }}
            animate={{ scale: 1, y: 0 }}
            exit={{ scale: 0.85, opacity: 0 }}
            transition={{ type: "spring", damping: 18 }}
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-sm rounded-3xl bg-gradient-to-br from-amber-400 via-orange-500 to-pink-500 p-1 shadow-2xl"
          >
            <button
              onClick={close}
              className="absolute end-3 top-3 z-10 grid h-7 w-7 place-items-center rounded-full bg-black/20 text-white"
              aria-label="Fermer"
            >
              <X size={14} />
            </button>
            <div className="rounded-[22px] bg-card p-6 text-center">
              <motion.div
                initial={{ rotate: -10, scale: 0 }}
                animate={{ rotate: 0, scale: 1 }}
                transition={{ delay: 0.15, type: "spring" }}
                className="mx-auto mb-3 grid h-20 w-20 place-items-center rounded-full bg-gradient-to-br from-amber-400 to-orange-500 shadow-lg"
              >
                {awarded !== null ? (
                  <Sparkles className="text-white" size={40} />
                ) : (
                  <Coins className="text-white" size={40} />
                )}
              </motion.div>
              <h2 className="text-xl font-extrabold">
                {awarded !== null ? `+${awarded} TC Coins !` : "Récompense quotidienne"}
              </h2>
              <p className="mt-1 text-sm text-muted-foreground">
                {awarded !== null
                  ? "Reviens demain pour ta prochaine récompense"
                  : `Jour ${nextStreak}/7 — Récupère ${amount} coins`}
              </p>

              {/* Streak dots */}
              <div className="mt-4 flex justify-center gap-1.5">
                {[1, 2, 3, 4, 5, 6, 7].map((d) => {
                  const active = d <= nextStreak;
                  const isBonus = d === 7;
                  return (
                    <motion.div
                      key={d}
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      transition={{ delay: 0.05 * d }}
                      className={`grid h-8 w-8 place-items-center rounded-full text-[10px] font-bold ${
                        active
                          ? isBonus
                            ? "bg-gradient-to-br from-purple-500 to-pink-500 text-white"
                            : "bg-gradient-to-br from-amber-400 to-orange-500 text-white"
                          : "bg-muted text-muted-foreground"
                      }`}
                    >
                      {isBonus ? <Flame size={12} /> : d}
                    </motion.div>
                  );
                })}
              </div>

              {awarded === null && (
                <button
                  onClick={claim}
                  disabled={loading}
                  className="mt-5 w-full rounded-2xl bg-gradient-to-r from-amber-500 to-orange-600 py-3 text-sm font-bold text-white shadow-md active:scale-95 transition disabled:opacity-60"
                >
                  {loading ? "..." : `Récupérer ${amount} coins`}
                </button>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
