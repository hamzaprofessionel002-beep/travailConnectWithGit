/**
 * ItemDetailPage — affichage plein écran, attirant et personnalisé
 * selon le type de publication (produit, promo, formation, tuto,
 * avant/après, projet…). Remplace l'ancienne dialog box.
 */
import { motion } from "framer-motion";
import {
  ArrowLeft, Share2, Heart, Clock, Users, Award, MapPin, Flame, Send,
  FileText, Play, Tag, Sparkles, GraduationCap, Box, Images, Calendar,
  Eye, Package, CheckCircle2,
} from "lucide-react";
import { useState } from "react";
import type { ShowroomSection } from "@/lib/showroom-items";
import { toast } from "sonner";

export interface DetailPayload {
  section: ShowroomSection;
  data: Record<string, unknown>;
}

const ACCENT: Record<ShowroomSection, {
  color: string; bg: string; gradient: string; label: string; icon: React.ReactNode;
}> = {
  feed:        { color: "text-accent-foreground", bg: "bg-accent/40",      gradient: "from-accent/60 via-accent/30 to-transparent",                   label: "Pour vous",     icon: <Sparkles size={14} /> },
  products:    { color: "text-primary",           bg: "bg-primary/10",     gradient: "from-primary/40 via-primary/15 to-transparent",                 label: "Produit",       icon: <Box size={14} /> },
  newProducts: { color: "text-tc-blue",           bg: "bg-tc-blue/10",     gradient: "from-tc-blue/40 via-tc-blue/15 to-transparent",                 label: "Nouveauté",     icon: <Sparkles size={14} /> },
  promotions:  { color: "text-destructive",       bg: "bg-destructive/10", gradient: "from-destructive/45 via-destructive/15 to-transparent",         label: "Promotion",     icon: <Flame size={14} /> },
  trainings:   { color: "text-tc-company",        bg: "bg-tc-company/10",  gradient: "from-tc-company/40 via-tc-company/15 to-transparent",           label: "Formation",     icon: <GraduationCap size={14} /> },
  reels:       { color: "text-tc-verified",       bg: "bg-tc-verified/10", gradient: "from-tc-verified/40 via-tc-verified/15 to-transparent",         label: "Tutoriel",      icon: <Play size={14} /> },
  beforeAfter: { color: "text-primary",           bg: "bg-primary/10",     gradient: "from-primary/40 via-primary/15 to-transparent",                 label: "Avant / Après", icon: <Images size={14} /> },
  samples:     { color: "text-tc-orange",         bg: "bg-tc-orange/10",   gradient: "from-tc-orange/45 via-tc-orange/15 to-transparent",             label: "Échantillon",   icon: <Tag size={14} /> },
  projects:    { color: "text-primary",           bg: "bg-primary/10",     gradient: "from-primary/40 via-primary/15 to-transparent",                 label: "Projet",        icon: <MapPin size={14} /> },
  tools:       { color: "text-primary",           bg: "bg-primary/10",     gradient: "from-primary/40 via-primary/15 to-transparent",                 label: "Outil",         icon: <Box size={14} /> },
};

/**
 * Affichage plein écran d'une publication. Reste exporté sous l'ancien
 * nom `ItemDetailModal` pour ne pas casser les imports existants.
 */
export function ItemDetailModal({ payload, onClose }: { payload: DetailPayload; onClose: () => void }) {
  const { section, data } = payload;
  const accent = ACCENT[section];
  const [liked, setLiked] = useState(false);

  const image = String(data.image ?? data.poster ?? data.after ?? data.before ?? "");
  const title = String(data.title ?? "Sans titre");
  const description = String(data.description ?? data.subtitle ?? "");
  const isVideo = typeof image === "string" && /\.(mp4|webm|mov|m4v)(\?|$)/i.test(image);

  function share() {
    if (typeof navigator !== "undefined" && "share" in navigator) {
      navigator.share({ title, text: description, url: window.location.href }).catch(() => {});
    } else {
      toast.success("Lien copié");
    }
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[70] bg-background overflow-y-auto"
    >
      {/* HERO */}
      <div className="relative">
        {section === "beforeAfter" ? (
          <div className="grid grid-cols-2 gap-1 bg-black">
            <div className="relative aspect-[4/5]">
              <img src={String(data.before ?? "")} alt="Avant" className="w-full h-full object-cover" />
              <span className="absolute bottom-3 left-3 text-[11px] font-bold px-2.5 py-1 rounded-full bg-black/60 text-white backdrop-blur">Avant</span>
            </div>
            <div className="relative aspect-[4/5]">
              <img src={String(data.after ?? "")} alt="Après" className="w-full h-full object-cover" />
              <span className="absolute bottom-3 right-3 text-[11px] font-bold px-2.5 py-1 rounded-full bg-white/90 text-foreground backdrop-blur">Après</span>
            </div>
          </div>
        ) : image ? (
          <div className="relative aspect-[4/5] sm:aspect-video bg-secondary">
            {isVideo ? (
              <video src={image} controls autoPlay playsInline className="w-full h-full object-cover" />
            ) : (
              <img src={image} alt={title} className="w-full h-full object-cover" />
            )}
            <div className={`absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t ${accent.gradient}`} />
            <div className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-background to-transparent" />
            {section === "reels" && !isVideo && (
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="size-16 rounded-full bg-white/90 flex items-center justify-center tc-shadow-elevated">
                  <Play size={26} className="fill-foreground text-foreground ml-1" />
                </div>
              </div>
            )}
            {section === "promotions" && Boolean(data.discount) && (
              <div className="absolute top-20 right-4 size-20 rounded-full bg-destructive text-destructive-foreground flex flex-col items-center justify-center font-black shadow-2xl rotate-12">
                <span className="text-2xl leading-none">-{Number(data.discount)}%</span>
                <span className="text-[9px] uppercase tracking-wider mt-0.5">Promo</span>
              </div>
            )}
          </div>
        ) : (
          <div className={`h-48 bg-gradient-to-br ${accent.gradient}`} />
        )}

        {/* TOP BAR overlay */}
        <div className="absolute top-0 inset-x-0 flex items-center justify-between p-3 safe-top">
          <button
            onClick={onClose}
            className="size-10 rounded-full bg-black/45 backdrop-blur flex items-center justify-center text-white active:scale-90 transition"
            aria-label="Retour"
          >
            <ArrowLeft size={18} />
          </button>
          <div className="flex gap-2">
            <button
              onClick={() => { setLiked((v) => !v); toast.success(liked ? "Retiré" : "Ajouté aux favoris"); }}
              className="size-10 rounded-full bg-black/45 backdrop-blur flex items-center justify-center text-white active:scale-90 transition"
              aria-label="J'aime"
            >
              <Heart size={16} className={liked ? "fill-destructive text-destructive" : ""} />
            </button>
            <button
              onClick={share}
              className="size-10 rounded-full bg-black/45 backdrop-blur flex items-center justify-center text-white active:scale-90 transition"
              aria-label="Partager"
            >
              <Share2 size={16} />
            </button>
          </div>
        </div>
      </div>

      {/* BODY */}
      <div className="max-w-xl mx-auto px-4 pt-3 pb-32">
        <motion.div
          initial={{ y: 10, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.05 }}
        >
          <div className={`inline-flex items-center gap-1.5 ${accent.bg} ${accent.color} text-[11px] font-bold px-3 py-1.5 rounded-full`}>
            {accent.icon}
            {accent.label}
          </div>

          <h1 className="font-bold text-2xl sm:text-3xl mt-3 leading-tight tracking-tight">{title}</h1>

          {/* Price hero for products */}
          {(section === "products" || section === "newProducts") && data.price != null && (
            <div className="mt-3 flex items-baseline gap-2">
              <span className="text-3xl font-black text-primary">{Number(data.price)}</span>
              <span className="text-sm font-medium text-muted-foreground">{String(data.currency ?? "DT")}</span>
            </div>
          )}

          {description && (
            <p className="text-sm text-muted-foreground mt-3 leading-relaxed whitespace-pre-line">{description}</p>
          )}
        </motion.div>

        {/* SECTION-SPECIFIC BLOCKS */}
        <motion.div
          initial={{ y: 10, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.12 }}
          className="mt-5 space-y-3"
        >
          {section === "promotions" && (
            <div className="rounded-2xl border border-destructive/30 bg-destructive/5 p-4 space-y-2">
              <div className="flex items-center gap-2">
                <Flame size={16} className="text-destructive" />
                <h3 className="font-bold text-sm text-destructive">Offre exclusive</h3>
              </div>
              {Boolean(data.endsAt) && (
                <p className="text-xs text-foreground inline-flex items-center gap-1.5">
                  <Clock size={12} />
                  Valable jusqu'au <strong>{new Date(String(data.endsAt)).toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" })}</strong>
                </p>
              )}
              {data.stock != null && (
                <p className="text-xs text-foreground inline-flex items-center gap-1.5">
                  <Package size={12} /> Stock restant : <strong>{Number(data.stock)} unités</strong>
                </p>
              )}
            </div>
          )}

          {section === "trainings" && (
            <div className="grid grid-cols-2 gap-2">
              {Boolean(data.duration) && (
                <Stat icon={<Clock size={14} />} label="Durée" value={String(data.duration)} />
              )}
              {Boolean(data.date) && (
                <Stat icon={<Calendar size={14} />} label="Date" value={String(data.date)} />
              )}
              {data.participants != null && (
                <Stat icon={<Users size={14} />} label="Places" value={`${Number(data.participants)}`} />
              )}
              {Boolean(data.certificate) && (
                <Stat icon={<Award size={14} />} label="Certificat" value="Inclus" accent />
              )}
            </div>
          )}

          {section === "reels" && (
            <div className="flex items-center gap-3 text-xs text-muted-foreground border-y border-border py-3">
              {Boolean(data.duration) && (
                <span className="inline-flex items-center gap-1.5"><Clock size={13} />{String(data.duration)}</span>
              )}
              {data.views != null && (
                <span className="inline-flex items-center gap-1.5"><Eye size={13} />{(Number(data.views) / 1000).toFixed(1)}k vues</span>
              )}
            </div>
          )}

          {(section === "projects" || section === "beforeAfter") && Boolean(data.location) && (
            <p className="text-sm text-foreground inline-flex items-center gap-1.5">
              <MapPin size={14} className="text-primary" /> {String(data.location)}
            </p>
          )}

          {section === "projects" && Array.isArray(data.products) && (data.products as string[]).length > 0 && (
            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground mb-2">Produits utilisés</h3>
              <div className="flex flex-wrap gap-1.5">
                {(data.products as string[]).map((p) => (
                  <span key={p} className="text-xs px-3 py-1.5 rounded-full bg-primary/10 text-primary font-semibold">{p}</span>
                ))}
              </div>
            </div>
          )}

          {section === "samples" && (
            <div className="rounded-2xl bg-tc-orange/10 border border-tc-orange/30 p-4">
              <h3 className="font-bold text-sm text-tc-orange flex items-center gap-2"><Tag size={14} /> Échantillon disponible</h3>
              <p className="text-xs text-muted-foreground mt-1">Recevez un échantillon gratuit pour évaluer la qualité avant commande.</p>
            </div>
          )}

          {(section === "products" || section === "newProducts") && Array.isArray((data as Record<string, unknown>).colors) && ((data as Record<string, unknown>).colors as string[]).length > 0 && (
            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground mb-2">Coloris</h3>
              <div className="flex gap-2">
                {((data as Record<string, unknown>).colors as string[]).map((c, i) => (
                  <span key={i} className="size-8 rounded-full ring-2 ring-background tc-shadow-card" style={{ background: c }} />
                ))}
              </div>
            </div>
          )}

          {(section === "products" || section === "newProducts") && (
            <div className="rounded-2xl bg-secondary/50 p-4 space-y-2">
              <Feature icon={<CheckCircle2 size={14} className="text-tc-green" />} text="Disponible en stock" />
              <Feature icon={<CheckCircle2 size={14} className="text-tc-green" />} text="Livraison rapide" />
              <Feature icon={<CheckCircle2 size={14} className="text-tc-green" />} text="Garantie fabricant" />
            </div>
          )}
        </motion.div>
      </div>

      {/* STICKY CTA */}
      <div className="fixed bottom-0 inset-x-0 z-[71] bg-card/95 backdrop-blur border-t border-border safe-bottom">
        <div className="max-w-xl mx-auto p-3 flex gap-2">
          {section === "products" || section === "newProducts" ? (
            <>
              <button onClick={() => toast.success("Fiche envoyée")} className="flex-1 h-12 rounded-xl bg-secondary text-secondary-foreground text-sm font-semibold flex items-center justify-center gap-2">
                <FileText size={15} /> Fiche
              </button>
              <button onClick={() => toast.success("Devis envoyé")} className="flex-[1.5] h-12 rounded-xl bg-primary text-primary-foreground text-sm font-semibold flex items-center justify-center gap-2 tc-shadow-elevated">
                <Send size={15} /> Demander un devis
              </button>
            </>
          ) : section === "promotions" ? (
            <button onClick={() => toast.success("Promotion activée")} className="w-full h-12 rounded-xl bg-destructive text-destructive-foreground text-sm font-bold flex items-center justify-center gap-2 tc-shadow-elevated">
              <Flame size={16} /> Profiter de l'offre
            </button>
          ) : section === "trainings" ? (
            <button onClick={() => toast.success("Inscription enregistrée")} className="w-full h-12 rounded-xl bg-primary text-primary-foreground text-sm font-bold flex items-center justify-center gap-2 tc-shadow-elevated">
              <GraduationCap size={16} /> Je m'inscris
            </button>
          ) : section === "samples" ? (
            <button onClick={() => toast.success("Échantillon demandé")} className="w-full h-12 rounded-xl bg-tc-orange text-white text-sm font-bold flex items-center justify-center gap-2 tc-shadow-elevated">
              <Send size={16} /> Demander un échantillon
            </button>
          ) : section === "reels" ? (
            <button onClick={() => toast.success("Tutoriel sauvegardé")} className="w-full h-12 rounded-xl bg-primary text-primary-foreground text-sm font-bold flex items-center justify-center gap-2">
              <Play size={16} /> Voir le tutoriel
            </button>
          ) : (
            <>
              <button onClick={onClose} className="flex-1 h-12 rounded-xl bg-secondary text-secondary-foreground text-sm font-semibold">
                Retour
              </button>
              <button onClick={() => toast.success("Contact envoyé")} className="flex-1 h-12 rounded-xl bg-primary text-primary-foreground text-sm font-semibold flex items-center justify-center gap-2">
                <Send size={15} /> Contacter
              </button>
            </>
          )}
        </div>
      </div>
    </motion.div>
  );
}

/* ------------------------------- Sub-blocks ------------------------------- */
function Stat({ icon, label, value, accent }: { icon: React.ReactNode; label: string; value: string; accent?: boolean }) {
  return (
    <div className={`rounded-xl p-3 ${accent ? "bg-tc-green/10 text-tc-green" : "bg-secondary/60"}`}>
      <div className="flex items-center gap-1.5 text-[10px] uppercase tracking-wider opacity-70">{icon}{label}</div>
      <p className="font-bold text-sm mt-0.5">{value}</p>
    </div>
  );
}

function Feature({ icon, text }: { icon: React.ReactNode; text: string }) {
  return (
    <div className="flex items-center gap-2 text-xs text-foreground">
      {icon} {text}
    </div>
  );
}
