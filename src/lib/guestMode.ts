/**
 * Mode invité — permet d'explorer Travail Connect sans compte.
 * Les actions sensibles (publier, contacter, favoris, devis, chat)
 * déclenchent une invitation discrète à se connecter.
 */
import { useEffect, useState } from "react";

const KEY = "tc.guestMode";

export function isGuestMode(): boolean {
  if (typeof window === "undefined") return false;
  try {
    return window.localStorage.getItem(KEY) === "1";
  } catch {
    return false;
  }
}

export function setGuestMode(on: boolean): void {
  try {
    if (on) window.localStorage.setItem(KEY, "1");
    else window.localStorage.removeItem(KEY);
    window.dispatchEvent(new Event("tc:guestMode"));
  } catch {
    /* ignore */
  }
}

export function useGuestMode(): boolean {
  const [v, setV] = useState<boolean>(() => isGuestMode());
  useEffect(() => {
    const sync = () => setV(isGuestMode());
    window.addEventListener("tc:guestMode", sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener("tc:guestMode", sync);
      window.removeEventListener("storage", sync);
    };
  }, []);
  return v;
}
