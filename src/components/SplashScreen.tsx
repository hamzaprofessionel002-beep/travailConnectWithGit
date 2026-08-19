import { useEffect, useState } from "react";

/**
 * Splash minimaliste : logo TC animé + nom de l'app + phrase dialecte TN.
 * Affiché ~2.5s au premier rendu de la session.
 */
const TN_PHRASES = [
  "أهلا بيك في تونس كونكت 👋",
  "دڨش… ونلقالك الحرفي الماهر 🛠️",
  "خدمتك على بعد دڨة 💙",
];

export function SplashScreen({ onDone }: { onDone?: () => void }) {
  const [leaving, setLeaving] = useState(false);
  const [phrase] = useState(() => TN_PHRASES[Math.floor(Math.random() * TN_PHRASES.length)]);

  useEffect(() => {
    const t1 = setTimeout(() => setLeaving(true), 2200);
    const t2 = setTimeout(() => onDone?.(), 2600);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, [onDone]);

  return (
    <div
      className={`fixed inset-0 z-[100] flex flex-col items-center justify-center bg-background transition-opacity duration-400 ${
        leaving ? "opacity-0 pointer-events-none" : "opacity-100"
      }`}
    >
      <div className="relative">
        <div className="absolute inset-0 rounded-3xl bg-primary/30 blur-2xl animate-pulse" />
        <div className="relative w-24 h-24 rounded-3xl bg-gradient-brand flex items-center justify-center shadow-2xl animate-scale-in">
          <span className="text-primary-foreground font-extrabold text-3xl tracking-tight">TC</span>
        </div>
      </div>
      <p className="mt-6 text-lg font-bold tracking-tight text-foreground animate-fade-in">
        Travail Connect
      </p>
      <p
        dir="rtl"
        className="mt-2 text-sm text-muted-foreground animate-fade-in px-6 text-center"
        style={{ animationDelay: "300ms", animationFillMode: "both" }}
      >
        {phrase}
      </p>
      <div className="mt-5 flex gap-1.5">
        <span className="w-2 h-2 rounded-full bg-primary animate-bounce" style={{ animationDelay: "0ms" }} />
        <span className="w-2 h-2 rounded-full bg-primary animate-bounce" style={{ animationDelay: "150ms" }} />
        <span className="w-2 h-2 rounded-full bg-primary animate-bounce" style={{ animationDelay: "300ms" }} />
      </div>
    </div>
  );
}
