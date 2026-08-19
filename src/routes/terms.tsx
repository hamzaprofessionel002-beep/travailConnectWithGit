import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { ArrowLeft, ShieldCheck, Globe, Download } from "lucide-react";
import { useAppStore } from "@/store/useAppStore";
import { termsByLocale } from "@/content/terms";
import termsPdf from "@/assets/terms.pdf.asset.json";

export const Route = createFileRoute("/terms")({
  component: TermsPage,
  head: () => ({ meta: [{ title: "Conditions générales — Travail Connect" }] }),
});

function TermsPage() {
  const storeLang = useAppStore((s) => s.language);
  const [lang, setLang] = useState<"fr" | "ar" | "ar_tn" | "en">(storeLang);
  const t = termsByLocale[lang];
  const isRtl = lang === "ar" || lang === "ar_tn";

  return (
    <div className="min-h-screen bg-gradient-to-b from-primary/5 via-background to-background pb-16" dir={isRtl ? "rtl" : "ltr"}>
      {/* Header */}
      <div className="sticky top-0 z-40 backdrop-blur-xl bg-card/80 border-b border-border">
        <div className="max-w-2xl mx-auto flex items-center gap-3 px-4 py-3">
          <Link to="/" className="p-2 -ms-2 rounded-full hover:bg-secondary" aria-label="Retour à l'app">
            <ArrowLeft size={20} />
          </Link>
          <h1 className="text-base font-bold flex-1 truncate">{t.title}</h1>
          <div className="flex items-center gap-1 rounded-full bg-secondary px-2 py-1">
            <Globe size={12} className="text-muted-foreground" />
            <select
              value={lang}
              onChange={(e) => setLang(e.target.value as typeof lang)}
              className="text-xs bg-transparent focus:outline-none"
            >
              <option value="fr">FR</option>
              <option value="ar">AR</option>
              <option value="ar_tn">تونسي</option>
              <option value="en">EN</option>
            </select>
          </div>
        </div>
      </div>

      <div className="max-w-2xl mx-auto px-5 pt-8">
        {/* Hero */}
        <div className="flex flex-col items-center text-center mb-8">
          <div className="size-16 rounded-3xl bg-gradient-to-br from-primary to-primary/60 flex items-center justify-center shadow-xl shadow-primary/30 mb-3">
            <ShieldCheck className="text-primary-foreground" size={32} />
          </div>
          <h2 className="text-2xl font-extrabold tracking-tight">{t.title}</h2>
          <p className="text-sm text-muted-foreground mt-2 max-w-md">{t.intro}</p>
        </div>

        {/* Sections */}
        <div className="space-y-3">
          {t.sections.map((s, i) => (
            <article
              key={s.title}
              className="group bg-card rounded-2xl p-5 border border-border hover:border-primary/40 transition-colors shadow-sm"
            >
              <div className="flex items-start gap-3">
                <span className="shrink-0 size-8 rounded-full bg-primary/10 text-primary flex items-center justify-center text-xs font-bold">
                  {i + 1}
                </span>
                <div className="flex-1">
                  <h3 className="font-semibold text-sm mb-1">{s.title.replace(/^\d+\.\s*/, "")}</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">{s.body}</p>
                </div>
              </div>
            </article>
          ))}
        </div>

        {/* Acceptance */}
        <div className="mt-8 rounded-2xl bg-gradient-to-br from-primary/10 to-primary/5 border border-primary/20 p-5 text-center">
          <p className="text-sm font-medium">{t.acceptance}</p>
        </div>

        {/* Back to app + download */}
        <div className="mt-8 flex flex-col sm:flex-row gap-3 justify-center items-center">
          <Link
            to="/"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-gradient-to-r from-primary to-primary/80 text-primary-foreground text-sm font-semibold shadow-lg shadow-primary/30 active:scale-95 transition-transform"
          >
            <ArrowLeft size={16} /> Retour à l'application
          </Link>
          <a
            href={termsPdf.url}
            target="_blank"
            rel="noopener"
            className="inline-flex items-center gap-2 px-5 py-3 rounded-full border border-border bg-card text-sm font-semibold hover:bg-secondary transition-colors"
          >
            <Download size={14} /> Télécharger le PDF officiel (FR / AR)
          </a>
        </div>
      </div>
    </div>
  );
}
