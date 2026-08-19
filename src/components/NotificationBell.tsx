/**
 * Phase 3 — Cloche de notifications avec badge non-lus + son court
 * pour les notifs urgentes. Lit `notifications` depuis le store
 * (alimenté par AuthSync) — aucun appel Firestore additionnel.
 */
import { useEffect, useMemo, useRef } from "react";
import { Bell } from "lucide-react";
import { Link } from "@tanstack/react-router";
import { useAppStore } from "@/store/useAppStore";

// Bip court (sine 880 Hz, 200 ms) — généré via WebAudio sans asset.
function playUrgentBeep() {
  try {
    type CtxCtor = typeof AudioContext;
    const W = window as Window & { webkitAudioContext?: CtxCtor };
    const Ctor: CtxCtor | undefined = window.AudioContext ?? W.webkitAudioContext;
    if (!Ctor) return;
    const ctx = new Ctor();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.frequency.value = 880;
    osc.type = "sine";
    gain.gain.setValueAtTime(0.001, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.2, ctx.currentTime + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.25);
    osc.connect(gain).connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.3);
  } catch { /* silently ignore */ }
}

export function NotificationBell() {
  const notifications = useAppStore((s) => s.notifications);
  const unread = useMemo(() => notifications.filter((n) => !n.read).length, [notifications]);
  const lastUrgentIdRef = useRef<string | null>(null);

  useEffect(() => {
    const urgent = notifications.find((n) => n.urgent && !n.read);
    if (urgent && urgent.id !== lastUrgentIdRef.current) {
      lastUrgentIdRef.current = urgent.id;
      playUrgentBeep();
    }
  }, [notifications]);

  return (
    <Link
      to="/notifications"
      className="relative inline-flex items-center justify-center h-10 w-10 rounded-full hover:bg-muted transition-colors"
      aria-label={`Notifications${unread ? `, ${unread} non lues` : ""}`}
    >
      <Bell className="h-5 w-5" />
      {unread > 0 && (
        <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-destructive text-destructive-foreground text-[10px] font-bold flex items-center justify-center">
          {unread > 99 ? "99+" : unread}
        </span>
      )}
    </Link>
  );
}