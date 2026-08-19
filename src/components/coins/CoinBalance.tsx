/**
 * Header badge showing user's TC Coins balance + opens EarnCoinsSheet.
 */
import { useEffect, useState } from "react";
import { Coins } from "lucide-react";
import { useAuth } from "@/integrations/firebase/auth-context";
import { getCoinSnapshot } from "@/lib/coins";
import { EarnCoinsSheet } from "./EarnCoinsSheet";

export function CoinBalance() {
  const { user, profile } = useAuth();
  const [balance, setBalance] = useState<number>(0);
  const [open, setOpen] = useState(false);

  const refresh = async () => {
    if (!user) return setBalance(0);
    const s = await getCoinSnapshot(user.uid);
    setBalance(s.balance);
  };

  useEffect(() => {
    void refresh();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.uid, profile?.uid]);

  if (!user) return null;

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="inline-flex items-center gap-1.5 px-2.5 h-8 rounded-full bg-gradient-to-r from-amber-400 to-orange-500 text-white text-xs font-bold shadow-sm active:scale-95 transition"
        title="Travail Coins"
      >
        <Coins size={14} />
        <span>{balance}</span>
      </button>
      <EarnCoinsSheet open={open} onClose={() => setOpen(false)} onChange={refresh} />
    </>
  );
}
