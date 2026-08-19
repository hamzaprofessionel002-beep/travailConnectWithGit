/**
 * Showroom Société — page détail.
 * Architecture : sections indépendantes lazy-mountées (IntersectionObserver),
 * images `loading="lazy"`, animations légères Framer Motion, mobile-first.
 */
import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import {
  ArrowLeft, BadgeCheck, Star, Users, Phone, MessageCircle, Heart, Share2,
  Bookmark, FileText, Send, Sparkles, GraduationCap, Play, Images, Tag,
  Box, MapPin, ThumbsUp, Calculator, ChevronRight, Clock, Flame, Award,
} from "lucide-react";
import { toast } from "sonner";
import { getShowroom, type ShowroomProduct, type Showroom } from "@/lib/showroom-data";
import { useInView } from "@/hooks/useInView";

export const Route = createFileRoute("/showroom/$showroomId")({
  component: ShowroomDetail,
  loader: ({ params }) => {
    const sr = getShowroom(params.showroomId);
    if (!sr) throw notFound();
    return sr;
  },
  notFoundComponent: () => (
    <div className="min-h-screen flex items-center justify-center p-6 text-center">
      <div>
        <p className="text-5xl">🛍️</p>
        <p className="mt-3 font-semibold">Showroom introuvable</p>
        <Link to="/showroom" className="text-primary text-sm mt-2 inline-block">← Retour</Link>
      </div>
    </div>
  ),
});

function ShowroomDetail() {
  const sr = Route.useLoaderData();
  return <ShowroomView sr={sr} backHref="/showroom" />;
}

import { Plus } from "lucide-react";
import { AddItemDialog } from "@/components/showroom/AddItemDialog";
import { EditOverlay } from "@/components/showroom/EditOverlay";
import { ItemDetailModal } from "@/components/showroom/ItemDetailModal";
import type { ShowroomSection, ShowroomItem } from "@/lib/showroom-items";

type ActionRenderer = (taggedId: string, position?: "top-left" | "top-right" | "bottom-right") => React.ReactNode;
type OpenItem = (section: ShowroomSection, data: Record<string, unknown>) => void;

export function ShowroomView({
  sr, backHref, footer, editable, companyId, ownerUid, userItems, onLocalAdd,
}: {
  sr: Showroom; backHref: string; footer?: React.ReactNode;
  editable?: boolean; companyId?: string; ownerUid?: string | null;
  /** Items utilisateurs bruts venant de Firestore (avant tag `user-`). */
  userItems?: ShowroomItem[];
  onLocalAdd?: (section: ShowroomSection, data: Record<string, unknown>) => void;
}) {
  const [following, setFollowing] = useState(false);
  const [adding, setAdding] = useState<ShowroomSection | null>(null);
  const [editing, setEditing] = useState<{ section: ShowroomSection; itemId: string; data: Record<string, unknown> } | null>(null);
  const [detail, setDetail] = useState<{ section: ShowroomSection; data: Record<string, unknown> } | null>(null);
  const canEdit = Boolean(editable && companyId);

  // Map id-taggué (`user-xxx`) -> item original pour les actions edit/delete
  const userMap = useMemo(() => {
    const m = new Map<string, ShowroomItem>();
    for (const it of userItems ?? []) m.set(`user-${it.id}`, it);
    return m;
  }, [userItems]);

  const getActions: ActionRenderer = (taggedId, position) => {
    if (!canEdit || !companyId) return null;
    const item = userMap.get(taggedId);
    if (!item) return null;
    return (
      <EditOverlay
        companyId={companyId}
        itemId={item.id}
        position={position}
        onEdit={() => setEditing({ section: item.section, itemId: item.id, data: item.data })}
      />
    );
  };

  const openItem: OpenItem = (section, data) => setDetail({ section, data });

  const addBtn = (s: ShowroomSection) =>
    canEdit ? (
      <button
        onClick={() => setAdding(s)}
        className="inline-flex items-center gap-1 text-[11px] font-semibold text-primary hover:underline"
        aria-label={`Ajouter à ${s}`}
      >
        <Plus size={12} /> Ajouter
      </button>
    ) : null;
  return (
    <div className="min-h-screen bg-background pb-24">
      <Header sr={sr} backHref={backHref} following={following} onToggle={() => { setFollowing((v) => !v); toast.success(following ? "Désabonné" : "Vous suivez " + sr.name); }} />
      <Feed items={sr.feed} headerAction={addBtn("feed")} getActions={getActions} onOpen={openItem} />
      <LazySection title="Produits" icon={<Box size={16} />} headerAction={addBtn("products")}><Products items={sr.products} getActions={getActions} onOpen={openItem} /></LazySection>
      <LazySection title="Nouveautés" icon={<Sparkles size={16} />} headerAction={addBtn("newProducts")}><Newcomers items={sr.newProducts} getActions={getActions} onOpen={openItem} /></LazySection>
      <LazySection title="Promotions" icon={<Flame size={16} />} accent headerAction={addBtn("promotions")}><Promotions items={sr.promotions} getActions={getActions} onOpen={openItem} /></LazySection>
      <LazySection title="Formations" icon={<GraduationCap size={16} />} headerAction={addBtn("trainings")}><Trainings items={sr.trainings} getActions={getActions} onOpen={openItem} /></LazySection>
      <LazySection title="Tutoriels courts" icon={<Play size={16} />} headerAction={addBtn("reels")}><Reels items={sr.reels} getActions={getActions} onOpen={openItem} /></LazySection>
      <LazySection title="Avant / Après" icon={<Images size={16} />} headerAction={addBtn("beforeAfter")}><BeforeAfter items={sr.beforeAfter} getActions={getActions} onOpen={openItem} /></LazySection>
      <LazySection title="Échantillons & catalogues" icon={<Tag size={16} />} headerAction={addBtn("samples")}><Samples items={sr.samples} getActions={getActions} onOpen={openItem} /></LazySection>
      <LazySection title="Projets réalisés" icon={<MapPin size={16} />} headerAction={addBtn("projects")}><Projects items={sr.projects} getActions={getActions} onOpen={openItem} /></LazySection>
      <LazySection title="Avis artisans" icon={<ThumbsUp size={16} />}><Reviews items={sr.reviews} rating={sr.rating} count={sr.reviewsCount} /></LazySection>
      <LazySection title="Outils intelligents" icon={<Calculator size={16} />} headerAction={addBtn("tools")}><Tools items={sr.tools} getActions={getActions} /></LazySection>
      <Engagement />
      {footer}
      {adding && companyId && (
        <AddItemDialog
          open
          section={adding}
          companyId={companyId}
          ownerUid={ownerUid}
          onClose={() => setAdding(null)}
          onLocalAdd={(data) => onLocalAdd?.(adding, data)}
        />
      )}
      {editing && companyId && (
        <AddItemDialog
          open
          section={editing.section}
          companyId={companyId}
          ownerUid={ownerUid}
          existing={{ itemId: editing.itemId, data: editing.data }}
          onClose={() => setEditing(null)}
        />
      )}
      {detail && <ItemDetailModal payload={detail} onClose={() => setDetail(null)} />}
    </div>
  );
}

/* --------------------------------- HEADER --------------------------------- */
function Header({ sr, backHref, following, onToggle }: { sr: Showroom; backHref: string; following: boolean; onToggle: () => void }) {
  return (
    <header className="relative">
      <div className="relative h-44 sm:h-56 overflow-hidden">
        <img src={sr.cover} alt="" className="absolute inset-0 w-full h-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-black/30" />
        <Link to={backHref} className="absolute top-3 left-3 size-9 rounded-full bg-black/40 backdrop-blur flex items-center justify-center text-white">
          <ArrowLeft size={18} />
        </Link>
        <button className="absolute top-3 right-3 size-9 rounded-full bg-black/40 backdrop-blur flex items-center justify-center text-white" aria-label="Partager">
          <Share2 size={16} />
        </button>
      </div>
      <div className="px-4 -mt-10 relative">
        <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="bg-card rounded-2xl tc-shadow-elevated p-4 flex gap-3 items-start">
          <div className="size-16 rounded-xl overflow-hidden ring-2 ring-background shrink-0">
            <img src={sr.logo} alt={sr.name} className="w-full h-full object-cover" />
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-1.5">
              <h1 className="font-semibold text-base truncate">{sr.name}</h1>
              {sr.verified && <BadgeCheck size={14} className="text-tc-verified shrink-0" />}
            </div>
            <p className="text-xs text-muted-foreground">{sr.category}</p>
            <div className="flex items-center gap-3 mt-1.5 text-xs">
              <span className="flex items-center gap-0.5 font-medium"><Star size={12} className="fill-tc-yellow text-tc-yellow" />{(sr.rating ?? 0).toFixed(1)}<span className="text-muted-foreground"> ({sr.reviewsCount ?? 0})</span></span>
              <span className="flex items-center gap-1 text-muted-foreground"><Users size={12} />{((sr.followers ?? 0) / 1000).toFixed(1)}k</span>
            </div>
          </div>
        </motion.div>
        <div className="grid grid-cols-3 gap-2 mt-3">
          <button onClick={onToggle} className={`h-10 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition ${following ? "bg-secondary text-secondary-foreground" : "bg-primary text-primary-foreground"}`}>
            <Heart size={14} className={following ? "fill-current" : ""} />{following ? "Suivi" : "Suivre"}
          </button>
          <a href={`tel:${sr.phone}`} className="h-10 rounded-xl bg-card border border-border text-xs font-semibold flex items-center justify-center gap-1.5"><Phone size={14} />Contacter</a>
          <a href={`https://wa.me/${(sr.whatsapp ?? "").replace(/[^0-9]/g, "")}`} target="_blank" rel="noreferrer" className="h-10 rounded-xl bg-tc-green/15 text-tc-green text-xs font-semibold flex items-center justify-center gap-1.5"><MessageCircle size={14} />WhatsApp</a>
        </div>
        <p className="text-xs text-muted-foreground mt-3 leading-relaxed">{sr.about}</p>
      </div>
    </header>
  );
}

/* ------------------------------ LAZY SECTION ------------------------------ */
function LazySection({ title, icon, accent, children, headerAction }: { title: string; icon: React.ReactNode; accent?: boolean; children: React.ReactNode; headerAction?: React.ReactNode }) {
  const { ref, inView } = useInView<HTMLElement>();
  return (
    <section ref={ref} className="mt-7 px-4">
      <div className="flex items-center justify-between mb-2.5">
        <h2 className={`flex items-center gap-1.5 font-semibold text-sm ${accent ? "text-destructive" : "text-foreground"}`}>
          <span className={`size-6 rounded-lg flex items-center justify-center ${accent ? "bg-destructive/10 text-destructive" : "bg-primary/10 text-primary"}`}>{icon}</span>
          {title}
        </h2>
        <div className="flex items-center gap-3">
          {headerAction}
          <button className="text-xs text-muted-foreground flex items-center">Tout voir<ChevronRight size={12} /></button>
        </div>
      </div>
      {inView ? (
        <motion.div initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.25 }}>{children}</motion.div>
      ) : (
        <Skeleton />
      )}
    </section>
  );
}

function Skeleton() {
  return (
    <div className="flex gap-2 overflow-hidden">
      {Array.from({ length: 3 }).map((_, i) => (
        <div key={i} className="h-32 w-40 rounded-xl bg-muted animate-pulse shrink-0" />
      ))}
    </div>
  );
}

/* ---------------------------------- FEED ---------------------------------- */
function Feed({ items, headerAction, getActions, onOpen }: { items: Showroom["feed"]; headerAction?: React.ReactNode; getActions?: ActionRenderer; onOpen?: OpenItem }) {
  return (
    <div className="mt-5 px-4">
      <div className="flex items-center justify-between mb-2.5">
        <h2 className="font-semibold text-sm flex items-center gap-1.5">
          <span className="size-6 rounded-lg bg-accent/40 flex items-center justify-center text-accent-foreground">✨</span>
          Pour vous
        </h2>
        {headerAction}
      </div>
      <div className="flex gap-2 overflow-x-auto -mx-4 px-4 snap-x snap-mandatory hide-scrollbar">
        {items.map((it) => (
          <motion.div key={it.id} whileTap={{ scale: 0.97 }} onClick={() => onOpen?.("feed", it as unknown as Record<string, unknown>)} className="cursor-pointer shrink-0 w-44 snap-start rounded-xl overflow-hidden bg-card tc-shadow-card relative">
            <img loading="lazy" src={it.image} alt="" className="w-full h-28 object-cover" />
            {it.tag && <span className="absolute top-2 left-2 text-[10px] font-bold px-2 py-0.5 rounded-full bg-background/85 backdrop-blur text-foreground">{it.tag}</span>}
            <div className="p-2">
              <p className="text-xs font-semibold line-clamp-2 leading-snug">{it.title}</p>
            </div>
            {getActions?.(it.id, "top-right")}
          </motion.div>
        ))}
      </div>
    </div>
  );
}

/* -------------------------------- PRODUITS -------------------------------- */
function Products({ items, getActions, onOpen }: { items: ShowroomProduct[]; getActions?: ActionRenderer; onOpen?: OpenItem }) {
  return (
    <div className="grid grid-cols-2 gap-2.5">
      {items.map((p) => <ProductCard key={p.id} p={p} actions={getActions?.(p.id, "top-left")} onOpen={onOpen} section="products" />)}
    </div>
  );
}

function ProductCard({ p, actions, onOpen, section }: { p: ShowroomProduct; actions?: React.ReactNode; onOpen?: OpenItem; section: ShowroomSection }) {
  const [saved, setSaved] = useState(false);
  return (
    <motion.div whileTap={{ scale: 0.98 }} onClick={() => onOpen?.(section, p as unknown as Record<string, unknown>)} className="cursor-pointer bg-card rounded-2xl tc-shadow-card overflow-hidden flex flex-col">
      <div className="relative aspect-square bg-secondary">
        <img loading="lazy" src={p.image} alt={p.title} className="w-full h-full object-cover" />
        <button onClick={(e) => { e.stopPropagation(); setSaved((v) => !v); toast.success(saved ? "Retiré" : "Sauvegardé"); }} className="absolute top-2 right-2 size-7 rounded-full bg-background/85 backdrop-blur flex items-center justify-center">
          <Bookmark size={13} className={saved ? "fill-primary text-primary" : "text-foreground"} />
        </button>
        {!p.available && <span className="absolute bottom-2 left-2 text-[9px] font-bold px-2 py-0.5 rounded-full bg-background/90 text-muted-foreground">Rupture</span>}
        {actions}
      </div>
      <div className="p-2.5 flex flex-col gap-1">
        <p className="text-xs font-semibold line-clamp-1">{p.title}</p>
        <p className="text-[10px] text-muted-foreground line-clamp-2 leading-tight">{p.description}</p>
        <div className="flex items-center justify-between mt-0.5">
          <span className="text-sm font-bold text-primary">{p.price} <span className="text-[10px] font-medium text-muted-foreground">{p.currency}</span></span>
          {p.colors && (
            <div className="flex -space-x-1">
              {p.colors.slice(0, 3).map((c, i) => <span key={i} className="size-3 rounded-full ring-1 ring-background" style={{ background: c }} />)}
            </div>
          )}
        </div>
        <div className="grid grid-cols-2 gap-1.5 mt-1.5">
          {p.pdfUrl && <button onClick={(e) => e.stopPropagation()} className="h-7 rounded-md bg-secondary text-[10px] font-semibold flex items-center justify-center gap-1"><FileText size={10} />Fiche</button>}
          <button onClick={(e) => { e.stopPropagation(); toast.success("Devis envoyé"); }} className="h-7 rounded-md bg-primary text-primary-foreground text-[10px] font-semibold flex items-center justify-center gap-1 col-span-full sm:col-span-1"><Send size={10} />Devis</button>
        </div>
      </div>
    </motion.div>
  );
}

/* ------------------------------- NOUVEAUTÉS ------------------------------- */
function Newcomers({ items, getActions, onOpen }: { items: ShowroomProduct[]; getActions?: ActionRenderer; onOpen?: OpenItem }) {
  const badgeMap = { new: { l: "Nouveau", c: "bg-tc-blue text-white" }, trending: { l: "Trending", c: "bg-destructive text-white" }, recommended: { l: "Recommandé", c: "bg-tc-green text-white" } } as const;
  return (
    <div className="flex gap-2.5 overflow-x-auto -mx-4 px-4 hide-scrollbar snap-x snap-mandatory">
      {items.map((p) => {
        const b = p.badge ? badgeMap[p.badge] : null;
        return (
          <div key={p.id} onClick={() => onOpen?.("newProducts", p as unknown as Record<string, unknown>)} className="cursor-pointer shrink-0 w-56 snap-start bg-card rounded-2xl tc-shadow-card overflow-hidden">
            <div className="relative h-32 bg-secondary">
              <img loading="lazy" src={p.image} alt={p.title} className="w-full h-full object-cover" />
              {b && <span className={`absolute top-2 left-2 text-[10px] font-bold px-2 py-0.5 rounded-full ${b.c}`}>{b.l}</span>}
              {getActions?.(p.id, "top-right")}
            </div>
            <div className="p-2.5">
              <p className="text-xs font-semibold line-clamp-1">{p.title}</p>
              <p className="text-[10px] text-muted-foreground line-clamp-2 mt-0.5">{p.description}</p>
              <p className="text-sm font-bold text-primary mt-1.5">{p.price} <span className="text-[10px] font-medium text-muted-foreground">{p.currency}</span></p>
            </div>
          </div>
        );
      })}
    </div>
  );
}

/* ------------------------------- PROMOTIONS ------------------------------- */
function Promotions({ items, getActions, onOpen }: { items: Showroom["promotions"]; getActions?: ActionRenderer; onOpen?: OpenItem }) {
  return (
    <div className="space-y-2.5">
      {items.map((p) => <PromoCard key={p.id} p={p} actions={getActions?.(p.id, "top-right")} onOpen={onOpen} />)}
    </div>
  );
}

function PromoCard({ p, actions, onOpen }: { p: Showroom["promotions"][number]; actions?: React.ReactNode; onOpen?: OpenItem }) {
  const remaining = useCountdown(p.endsAt);
  return (
    <motion.div whileTap={{ scale: 0.99 }} onClick={() => onOpen?.("promotions", p as unknown as Record<string, unknown>)} className="cursor-pointer relative rounded-2xl overflow-hidden tc-shadow-card">
      <img loading="lazy" src={p.image} alt="" className="absolute inset-0 w-full h-full object-cover" />
      <div className="absolute inset-0 bg-gradient-to-r from-black/75 via-black/50 to-black/20" />
      {actions}
      <div className="relative p-4 text-white flex items-center justify-between">
        <div>
          <div className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-destructive text-[10px] font-bold"><Flame size={10} />-{p.discount}%</div>
          <p className="font-semibold mt-1.5 text-sm">{p.title}</p>
          <div className="flex items-center gap-3 mt-1.5 text-[11px] opacity-90">
            <span className="flex items-center gap-1"><Clock size={11} />{remaining}</span>
            <span>Stock: {p.stock}</span>
          </div>
        </div>
        <button className="shrink-0 h-9 px-3 rounded-full bg-white text-foreground text-xs font-bold">Profiter</button>
      </div>
    </motion.div>
  );
}

function useCountdown(iso: string) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 60000);
    return () => clearInterval(t);
  }, []);
  return useMemo(() => {
    const diff = Math.max(0, new Date(iso).getTime() - now);
    const d = Math.floor(diff / (1000 * 60 * 60 * 24));
    const h = Math.floor((diff / (1000 * 60 * 60)) % 24);
    const m = Math.floor((diff / (1000 * 60)) % 60);
    if (d > 0) return `${d}j ${h}h`;
    if (h > 0) return `${h}h ${m}m`;
    return `${m}m`;
  }, [iso, now]);
}

/* -------------------------------- FORMATIONS ------------------------------ */
function Trainings({ items, getActions, onOpen }: { items: Showroom["trainings"]; getActions?: ActionRenderer; onOpen?: OpenItem }) {
  return (
    <div className="space-y-2.5">
      {items.map((t) => (
        <div key={t.id} onClick={() => onOpen?.("trainings", t as unknown as Record<string, unknown>)} className="cursor-pointer relative bg-card rounded-2xl tc-shadow-card overflow-hidden flex gap-3">
          <img loading="lazy" src={t.image} alt={t.title} className="w-24 h-24 object-cover" />
          <div className="flex-1 py-2 pr-2.5 min-w-0">
            <p className="text-xs font-semibold line-clamp-1">{t.title}</p>
            <p className="text-[10px] text-muted-foreground line-clamp-2 mt-0.5">{t.description}</p>
            <div className="flex items-center gap-2 mt-1.5 text-[10px] text-muted-foreground flex-wrap">
              <span className="flex items-center gap-0.5"><Clock size={10} />{t.duration}</span>
              <span>•</span>
              <span>{t.date}</span>
              <span>•</span>
              <span className="flex items-center gap-0.5"><Users size={10} />{t.participants}</span>
              {t.certificate && <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-full bg-tc-green/15 text-tc-green font-bold"><Award size={9} />Certifié</span>}
            </div>
            <button onClick={(e) => { e.stopPropagation(); toast.success("Inscription enregistrée"); }} className="mt-1.5 h-7 px-3 rounded-full bg-primary text-primary-foreground text-[10px] font-semibold">Participer</button>
          </div>
          {getActions?.(t.id, "top-right")}
        </div>
      ))}
    </div>
  );
}

/* --------------------------------- REELS ---------------------------------- */
function Reels({ items, getActions, onOpen }: { items: Showroom["reels"]; getActions?: ActionRenderer; onOpen?: OpenItem }) {
  return (
    <div className="flex gap-2 overflow-x-auto -mx-4 px-4 hide-scrollbar snap-x snap-mandatory">
      {items.map((r) => (
        <div key={r.id} onClick={() => onOpen?.("reels", r as unknown as Record<string, unknown>)} className="cursor-pointer shrink-0 w-32 snap-start relative rounded-2xl overflow-hidden bg-black aspect-[9/14]">
          <img loading="lazy" src={r.poster} alt={r.title} className="absolute inset-0 w-full h-full object-cover opacity-90" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
          <span className="absolute top-2 right-2 text-[9px] font-bold px-1.5 py-0.5 rounded bg-black/60 text-white">{r.duration}</span>
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="size-9 rounded-full bg-white/85 backdrop-blur flex items-center justify-center">
              <Play size={14} className="fill-foreground text-foreground ml-0.5" />
            </div>
          </div>
          <div className="absolute bottom-0 inset-x-0 p-2 text-white">
            <p className="text-[10px] font-semibold line-clamp-2">{r.title}</p>
            <p className="text-[9px] opacity-80">{(r.views / 1000).toFixed(1)}k vues</p>
          </div>
          {getActions?.(r.id, "top-left")}
        </div>
      ))}
    </div>
  );
}

/* ------------------------------- BEFORE/AFTER ----------------------------- */
function BeforeAfter({ items, getActions, onOpen }: { items: Showroom["beforeAfter"]; getActions?: ActionRenderer; onOpen?: OpenItem }) {
  return (
    <div className="space-y-3">
      {items.map((b) => <BACard key={b.id} b={b} actions={getActions?.(b.id, "bottom-right")} onOpen={onOpen} />)}
    </div>
  );
}

function BACard({ b, actions, onOpen }: { b: Showroom["beforeAfter"][number]; actions?: React.ReactNode; onOpen?: OpenItem }) {
  const [pos, setPos] = useState(50);
  return (
    <div className="relative rounded-2xl overflow-hidden tc-shadow-card bg-card">
      {actions}
      <div className="relative aspect-[16/10] select-none touch-none">
        <img loading="lazy" src={b.after} alt="" className="absolute inset-0 w-full h-full object-cover" />
        <div className="absolute inset-0 overflow-hidden" style={{ clipPath: `inset(0 ${100 - pos}% 0 0)` }}>
          <img loading="lazy" src={b.before} alt="" className="w-full h-full object-cover" />
        </div>
        <div className="absolute top-2 left-2 text-[10px] font-bold px-2 py-0.5 rounded-full bg-black/55 text-white">Avant</div>
        <div className="absolute top-2 right-2 text-[10px] font-bold px-2 py-0.5 rounded-full bg-white/85 text-foreground">Après</div>
        <div className="absolute inset-y-0" style={{ left: `${pos}%` }}>
          <div className="absolute inset-y-0 -ml-px w-0.5 bg-white" />
          <div className="absolute top-1/2 -translate-y-1/2 -ml-3 size-6 rounded-full bg-white tc-shadow-card flex items-center justify-center text-[10px] font-bold">⇆</div>
        </div>
        <input type="range" min={0} max={100} value={pos} onChange={(e) => setPos(Number(e.target.value))} className="absolute inset-0 w-full h-full opacity-0 cursor-ew-resize" aria-label="Comparer" />
      </div>
      <div onClick={() => onOpen?.("beforeAfter", b as unknown as Record<string, unknown>)} className="cursor-pointer p-2.5 flex items-center justify-between">
        <p className="text-xs font-semibold">{b.title}</p>
        <span className="text-[10px] text-muted-foreground flex items-center gap-0.5"><MapPin size={10} />{b.location}</span>
      </div>
    </div>
  );
}

/* -------------------------------- SAMPLES --------------------------------- */
function Samples({ items, getActions, onOpen }: { items: Showroom["samples"]; getActions?: ActionRenderer; onOpen?: OpenItem }) {
  return (
    <div className="grid grid-cols-2 gap-2.5">
      {items.map((s) => (
        <div key={s.id} onClick={() => onOpen?.("samples", s as unknown as Record<string, unknown>)} className="cursor-pointer relative bg-card rounded-2xl tc-shadow-card overflow-hidden">
          <img loading="lazy" src={s.image} alt={s.title} className="w-full h-24 object-cover" />
          {getActions?.(s.id, "top-right")}
          <div className="p-2.5">
            <p className="text-xs font-semibold line-clamp-1">{s.title}</p>
            <p className="text-[10px] text-muted-foreground line-clamp-2 mt-0.5">{s.description}</p>
            <button onClick={(e) => { e.stopPropagation(); toast.success("Demande envoyée"); }} className="mt-1.5 w-full h-7 rounded-md bg-primary/10 text-primary text-[10px] font-semibold flex items-center justify-center gap-1"><Send size={10} />Demander</button>
          </div>
        </div>
      ))}
    </div>
  );
}

/* -------------------------------- PROJECTS -------------------------------- */
function Projects({ items, getActions, onOpen }: { items: Showroom["projects"]; getActions?: ActionRenderer; onOpen?: OpenItem }) {
  return (
    <div className="flex gap-2.5 overflow-x-auto -mx-4 px-4 hide-scrollbar snap-x snap-mandatory">
      {items.map((p) => (
        <div key={p.id} onClick={() => onOpen?.("projects", p as unknown as Record<string, unknown>)} className="cursor-pointer relative shrink-0 w-64 snap-start rounded-2xl overflow-hidden bg-card tc-shadow-card">
          <img loading="lazy" src={p.image} alt={p.title} className="w-full h-32 object-cover" />
          {getActions?.(p.id, "top-right")}
          <div className="p-2.5">
            <p className="text-xs font-semibold">{p.title}</p>
            <p className="text-[10px] text-muted-foreground flex items-center gap-0.5 mt-0.5"><MapPin size={10} />{p.location}</p>
            <div className="flex flex-wrap gap-1 mt-1.5">
              {p.products.map((x) => <span key={x} className="text-[9px] px-1.5 py-0.5 rounded-full bg-primary/10 text-primary font-semibold">{x}</span>)}
            </div>
            <p className="text-[10px] text-muted-foreground mt-1.5">Artisans : {p.partners.join(", ")}</p>
          </div>
        </div>
      ))}
    </div>
  );
}

/* --------------------------------- REVIEWS -------------------------------- */
function Reviews({ items, rating, count }: { items: Showroom["reviews"]; rating: number; count: number }) {
  return (
    <div className="bg-card rounded-2xl tc-shadow-card p-3.5">
      <div className="flex items-center gap-3 pb-3 border-b border-border">
        <div className="text-center">
          <p className="text-3xl font-bold leading-none">{rating.toFixed(1)}</p>
          <div className="flex justify-center mt-1">{Array.from({ length: 5 }).map((_, i) => <Star key={i} size={11} className={i < Math.round(rating) ? "fill-tc-yellow text-tc-yellow" : "text-muted"} />)}</div>
          <p className="text-[10px] text-muted-foreground mt-0.5">{count} avis</p>
        </div>
        <div className="flex-1 space-y-1">
          {(["quality", "ease", "durability", "value"] as const).map((k) => {
            const labels = { quality: "Qualité", ease: "Facilité", durability: "Durabilité", value: "Qualité/Prix" } as const;
            const avg = items.reduce((a, r) => a + r[k], 0) / items.length;
            return (
              <div key={k} className="flex items-center gap-2 text-[10px]">
                <span className="w-20 text-muted-foreground">{labels[k]}</span>
                <div className="flex-1 h-1.5 bg-secondary rounded-full overflow-hidden"><div className="h-full bg-primary" style={{ width: `${(avg / 5) * 100}%` }} /></div>
                <span className="w-6 text-right font-semibold">{avg.toFixed(1)}</span>
              </div>
            );
          })}
        </div>
      </div>
      <div className="mt-3 space-y-3">
        {items.map((r) => (
          <div key={r.id} className="text-xs">
            <div className="flex items-center justify-between">
              <p className="font-semibold">{r.author} <span className="font-normal text-muted-foreground">· {r.role}</span></p>
              <div className="flex gap-0.5">{Array.from({ length: 5 }).map((_, i) => <Star key={i} size={10} className={i < r.rating ? "fill-tc-yellow text-tc-yellow" : "text-muted"} />)}</div>
            </div>
            <p className="text-muted-foreground mt-1 leading-snug">{r.comment}</p>
            <p className="text-[10px] text-muted-foreground/70 mt-0.5">{r.date}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ----------------------------------- TOOLS -------------------------------- */
function Tools({ items, getActions }: { items: Showroom["tools"]; getActions?: ActionRenderer }) {
  const [active, setActive] = useState<Showroom["tools"][number] | null>(null);
  return (
    <>
      <div className="grid grid-cols-2 gap-2.5">
        {items.map((t) => (
          <div key={t.id} className="relative">
            <button onClick={() => setActive(t)} className="w-full bg-card rounded-2xl tc-shadow-card p-3 text-left active:scale-[0.98] transition">
              <div className="size-9 rounded-xl bg-primary/10 flex items-center justify-center text-lg">{t.icon}</div>
              <p className="text-xs font-semibold mt-2">{t.title}</p>
              <p className="text-[10px] text-muted-foreground mt-0.5 line-clamp-2">{t.description}</p>
            </button>
            {getActions?.(t.id, "top-right")}
          </div>
        ))}
      </div>
      {active && <PaintCalc onClose={() => setActive(null)} title={active.title} />}
    </>
  );
}

function PaintCalc({ onClose, title }: { onClose: () => void; title: string }) {
  const [m2, setM2] = useState(20);
  const [coats, setCoats] = useState(2);
  const liters = ((m2 * coats) / 10).toFixed(1);
  const cost = (Number(liters) * 18).toFixed(0);
  return (
    <div className="fixed inset-0 z-50 bg-black/50 flex items-end sm:items-center justify-center p-4" onClick={onClose}>
      <motion.div initial={{ y: 30, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="bg-card w-full max-w-sm rounded-2xl p-5" onClick={(e) => e.stopPropagation()}>
        <p className="font-semibold text-sm">{title}</p>
        <p className="text-[11px] text-muted-foreground mt-0.5">Calcul rapide indicatif</p>
        <label className="block mt-3 text-xs">Surface (m²) — {m2}
          <input type="range" min={1} max={500} value={m2} onChange={(e) => setM2(Number(e.target.value))} className="w-full mt-1 accent-primary" />
        </label>
        <label className="block mt-2 text-xs">Couches — {coats}
          <input type="range" min={1} max={3} value={coats} onChange={(e) => setCoats(Number(e.target.value))} className="w-full mt-1 accent-primary" />
        </label>
        <div className="mt-3 grid grid-cols-2 gap-2">
          <div className="bg-secondary rounded-xl p-2.5"><p className="text-[10px] text-muted-foreground">Litres</p><p className="font-bold text-lg">{liters} L</p></div>
          <div className="bg-primary text-primary-foreground rounded-xl p-2.5"><p className="text-[10px] opacity-80">Coût indicatif</p><p className="font-bold text-lg">{cost} DT</p></div>
        </div>
        <button onClick={onClose} className="mt-4 w-full h-10 rounded-xl bg-secondary text-secondary-foreground text-xs font-semibold">Fermer</button>
      </motion.div>
    </div>
  );
}

/* ------------------------------- ENGAGEMENT ------------------------------- */
function Engagement() {
  return (
    <section className="mt-7 px-4">
      <div className="bg-gradient-to-br from-primary to-tc-blue text-primary-foreground rounded-2xl p-4 tc-shadow-elevated">
        <div className="flex items-center gap-2">
          <div className="size-9 rounded-xl bg-white/15 flex items-center justify-center"><Award size={18} /></div>
          <div>
            <p className="font-semibold text-sm">Top Artisan Peinture du mois</p>
            <p className="text-[11px] opacity-85">Gagnez des points, badges et récompenses</p>
          </div>
        </div>
        <div className="grid grid-cols-3 gap-2 mt-3">
          <Stat k="Points" v="1 240" />
          <Stat k="Badges" v="7" />
          <Stat k="Défi" v="3/5" />
        </div>
      </div>
    </section>
  );
}

function Stat({ k, v }: { k: string; v: string }) {
  return (
    <div className="bg-white/10 rounded-xl px-2.5 py-2 text-center">
      <p className="text-base font-bold leading-none">{v}</p>
      <p className="text-[10px] opacity-80 mt-0.5">{k}</p>
    </div>
  );
}
