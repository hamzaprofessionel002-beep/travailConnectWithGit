import { createFileRoute, useRouter } from "@tanstack/react-router";
import { ArrowLeft, Check } from "lucide-react";
import { useAppStore } from "@/store/useAppStore";


export const Route = createFileRoute("/language")({
  component: LanguagePage,
  head: () => ({
    meta: [{ title: "Langue — Travail Connect" }],
  }),
});

function LanguagePage() {
  const router = useRouter();
  const { language, setLanguage } = useAppStore();


  const langs = [
    { code: "fr" as const, label: "Français", flag: "🇫🇷", hint: "Langue par défaut" },
    { code: "ar" as const, label: "العربية", flag: "🇸🇦", hint: "اللغة العربية الفصحى" },
    { code: "ar_tn" as const, label: "تونسي", flag: "🇹🇳", hint: "بالدارجة التونسية" },
    { code: "en" as const, label: "English", flag: "🇬🇧", hint: "International" },
  ];

  return (
    <div className="pb-20">
      <div className="sticky top-0 z-40 bg-card/95 backdrop-blur-md border-b border-border">
        <div className="max-w-lg mx-auto flex items-center gap-3 px-4 py-3">
          <button type="button" onClick={() => router.history.back()} className="p-1 -ml-1" aria-label="Retour"><ArrowLeft size={22} /></button>
          <h1 className="text-lg font-bold flex-1">🌍 Langue</h1>
        </div>
      </div>

      <div className="max-w-lg mx-auto px-4 mt-4 space-y-2">
        {langs.map((l) => (
          <button
            key={l.code}
            onClick={() => setLanguage(l.code)}
            className={`flex items-center gap-3 w-full p-4 rounded-xl transition-all active:scale-[0.98] ${
              language === l.code ? "bg-primary/10 border-2 border-primary" : "bg-card tc-shadow-card border-2 border-transparent"
            }`}
          >
            <span className="text-2xl">{l.flag}</span>
            <div className="flex-1 text-left">
              <div className="text-sm font-semibold">{l.label}</div>
              <div className="text-xs text-muted-foreground">{l.hint}</div>
            </div>
            {language === l.code && <Check size={20} className="text-primary" />}
          </button>
        ))}
      </div>
    </div>
  );
}
