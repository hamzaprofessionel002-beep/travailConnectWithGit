import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useRef, useState } from "react";
import { toast } from "sonner";
import { useAppStore } from "@/store/useAppStore";
import { useAuth } from "@/integrations/firebase/auth-context";
import { firebaseErrorToMessage } from "@/integrations/firebase/errors";
import { useT } from "@/i18n/useT";
import {
  Globe, Bell, Lock, LogOut, LogIn, ChevronRight, Camera, Edit2, Building2, Heart, Inbox, Star, Loader2, FileText, CalendarClock, Radio, Lightbulb, RotateCcw,
} from "lucide-react";
import { Switch } from "@/components/ui/switch";
import { isCoachDisabled, setCoachDisabled, resetCoach } from "@/lib/coach";
import { FeatureHint } from "@/components/coach/FeatureHint";



export const Route = createFileRoute("/profile")({
  component: ProfilePage,
  head: () => ({
    meta: [{ title: "Profil — Travail Connect" }],
  }),
});

function ProfilePage() {
  const store = useAppStore();
  const auth = useAuth();
  const t = useT();
  const navigate = useNavigate();

  // Guest gets a *limited* menu: just language + "become pro".
  const guestMenu = [
    { icon: Globe, label: t("profile.language"), to: "/language" as const, extra: store.language === "fr" ? "Français" : "العربية" },
    { icon: Building2, label: t("profile.becomePro"), to: "/pro" as const, extra: undefined },
  ];

  const isPro = store.userRole === "worker" || store.userRole === "company";

  const fullMenu = [
    { icon: Edit2, label: t("profile.editProfile"), to: "/profile/edit" as const, extra: undefined },
    { icon: Heart, label: t("nav.favorites"), to: "/favorites" as const, extra: store.favoriteWorkers.size + store.favoriteCompanies.size || undefined },
    { icon: Inbox, label: t("menu.myRequests"), to: "/requests" as const, extra: undefined },
    { icon: FileText, label: t("menu.myQuotes"), to: "/quotes" as const, extra: undefined },
    { icon: CalendarClock, label: t("menu.myAppointments"), to: "/appointments" as const, extra: undefined },

    { icon: Star, label: t("menu.myReviews"), to: "/reviews" as const, extra: undefined },
    ...(isPro ? [{ icon: Building2, label: t("profile.proSpace"), to: "/pro" as const, extra: undefined }] : []),
    { icon: Globe, label: t("profile.language"), to: "/language" as const, extra: store.language === "fr" ? "Français" : "العربية" },
    { icon: Bell, label: t("profile.notifications"), to: "/notifications" as const, extra: undefined },
    { icon: Lock, label: t("profile.privacy"), to: "/privacy" as const, extra: undefined },
  ];

  const menuItems = store.isLoggedIn ? fullMenu : guestMenu;

  async function handleLogout() {
    try {
      await auth.logout();
      toast.success("Déconnexion réussie");
      navigate({ to: "/" });
    } catch (err) {
      toast.error(firebaseErrorToMessage(err));
    }
  }

  const fileRef = useRef<HTMLInputElement>(null);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);

  async function handleAvatarPick(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (e.target) e.target.value = "";
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      toast.error("Veuillez sélectionner une image");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      toast.error("Image trop volumineuse (max 5 MB)");
      return;
    }
    setUploadingAvatar(true);
    try {
      const dataUrl = await new Promise<string>((resolve, reject) => {
        const r = new FileReader();
        r.onload = () => resolve(String(r.result));
        r.onerror = () => reject(new Error("Lecture échouée"));
        r.readAsDataURL(file);
      });
      store.patchProfile({ userAvatar: dataUrl });
      try {
        if (auth.user) await auth.updateUserProfile({ avatar: dataUrl });
      } catch (err) {
        console.warn("Remote avatar save failed", err);
      }
      toast.success("Photo de profil mise à jour");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Échec de la mise à jour");
    } finally {
      setUploadingAvatar(false);
    }
  }

  return (
    <div className="pb-20">
      <div className="max-w-lg mx-auto">
        {/* Profile Header */}
        <div className="relative bg-gradient-brand pt-10 pb-16 px-4 tc-shadow-brand">
          <div className="flex items-center gap-4">
            <div className="relative">
              <img
                src={store.isLoggedIn ? store.userAvatar : "https://api.dicebear.com/9.x/personas/svg?seed=guest"}
                alt="Avatar"
                className="w-20 h-20 rounded-2xl bg-primary-foreground/20 object-cover border-2 border-primary-foreground/30"
              />
              <>
                <button
                  type="button"
                  onClick={() => fileRef.current?.click()}
                  disabled={uploadingAvatar}
                  className="absolute -bottom-1 -right-1 w-7 h-7 bg-card rounded-full flex items-center justify-center tc-shadow-card active:scale-95 disabled:opacity-60"
                  aria-label="Changer la photo de profil"
                >
                  {uploadingAvatar ? <Loader2 size={14} className="animate-spin text-foreground" /> : <Camera size={14} className="text-foreground" />}
                </button>
                <span className="absolute -top-1 -right-1">
                  <FeatureHint
                    id="profile.upload"
                    label="📷 Upload médias"
                    description="Ajoutez photos et vidéos (avatar, projets, devis). Compressées et sauvegardées en sécurité."
                    emoji="📷"
                  />
                </span>
                <input
                  ref={fileRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={handleAvatarPick}
                />
              </>
            </div>
            <div className="text-primary-foreground">
              <div className="flex items-center gap-1.5">
                <h1 className="font-bold text-lg">{store.isLoggedIn ? store.userName : t("profile.guest")}</h1>
                <FeatureHint
                  id="profile.user"
                  label="🧑 Profil utilisateur"
                  description="Gérez votre nom, photo, ville, langue et vos préférences de confidentialité depuis ce menu."
                  emoji="🧑"
                  tone="muted"
                />
              </div>
              {store.isLoggedIn ? (
                <>
                  {store.showPhone && store.userPhone && <p className="text-sm opacity-80">{store.userPhone}</p>}
                  {store.showLocation && store.userCity && <p className="text-sm opacity-80">{store.userCity}</p>}
                  <span className="inline-block mt-1 px-2 py-0.5 rounded-md bg-primary-foreground/20 text-[10px] font-medium">
                    {store.userRole === "client" ? t("profile.client") : store.userRole === "worker" ? t("profile.worker") : t("profile.company")}
                  </span>
                </>
              ) : (
                <p className="text-sm opacity-80">{t("profile.guestHint")}</p>
              )}
            </div>
          </div>
        </div>

        {/* Menu */}
        <div className="px-4 -mt-8 relative z-10">
          <div className="bg-card rounded-2xl tc-shadow-elevated overflow-hidden">
            {!store.isLoggedIn && (
              <Link
                to="/login"
                className="flex items-center gap-3 w-full px-4 py-3.5 border-b border-border active:bg-secondary transition-colors"
              >
                <LogIn size={20} className="text-primary" />
                <span className="flex-1 text-start text-sm font-medium">{t("profile.login")}</span>
                <ChevronRight size={16} className="text-muted-foreground" />
              </Link>
            )}
            {menuItems.map((item) => (
              <Link
                key={item.label}
                to={item.to}
                className="flex items-center gap-3 w-full px-4 py-3.5 border-b border-border last:border-0 active:bg-secondary transition-colors"
              >
                <item.icon size={20} className="text-muted-foreground" />
                <span className="flex-1 text-start text-sm font-medium">{item.label}</span>
                {item.extra && <span className="text-xs text-muted-foreground">{item.extra}</span>}
                <ChevronRight size={16} className="text-muted-foreground" />
              </Link>
            ))}
            {store.isLoggedIn && (
              <button
                onClick={handleLogout}
                className="flex items-center gap-3 w-full px-4 py-3.5 active:bg-secondary transition-colors"
              >
                <LogOut size={20} className="text-destructive" />
                <span className="flex-1 text-start text-sm font-medium text-destructive">{t("profile.logout")}</span>
              </button>
            )}
          </div>

          {/* Toggle Daggech — écoute permanente (disponible même en mode invité) */}
          {true && (

            <div className="mt-3 bg-card rounded-2xl tc-shadow-card overflow-hidden">
              <div className="flex items-center gap-3 px-4 py-3.5">
                <div
                  className={`relative w-9 h-9 rounded-xl flex items-center justify-center transition-colors ${
                    store.daggechAlwaysOn
                      ? "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400"
                      : "bg-muted text-muted-foreground"
                  }`}
                >
                  <Radio size={18} />
                  {store.daggechAlwaysOn && (
                    <span className="absolute inset-0 rounded-xl ring-2 ring-emerald-500/60 animate-pulse pointer-events-none" />
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-1.5">
                    <p className="text-sm font-medium leading-tight">
                      📡 Écoute Daggech {store.daggechAlwaysOn ? "(active)" : ""}
                    </p>
                    <FeatureHint
                      id="profile.daggech"
                      label="📡 Mode écoute permanente"
                      description="Quand activé, dites simplement « Daggech » pour lancer une recherche vocale sans toucher l'écran. Se coupe à la fermeture de l'app."
                      emoji="📡"
                    />
                  </div>
                  <p className="text-[11px] text-muted-foreground mt-0.5 leading-snug">
                    Active l'écoute permanente du mot-clé « Daggech ». Désactivée automatiquement à la fermeture de l'app.
                  </p>
                </div>
                <Switch
                  checked={store.daggechAlwaysOn}
                  onCheckedChange={(v) => store.setDaggechAlwaysOn(!!v)}
                  aria-label="Activer l'écoute permanente Daggech"
                />
              </div>
            </div>
          )}

          {/* Aide & découverte — coach marks intelligents */}
          <HelpAndDiscoveryCard />

          {/* À propos des fonctionnalités — démonstrations cliquables */}
          <FeatureGlossaryCard />
        </div>


        {/* Premium CTA */}
        {store.isLoggedIn && (
          <div className="px-4 mt-4">
            <Link
              to="/premium"
              className="block rounded-2xl bg-gradient-to-br from-indigo-500 via-purple-500 to-fuchsia-500 p-4 text-white shadow-lg active:scale-[0.99] transition-transform"
            >
              <div className="flex items-center gap-3">
                <div className="text-2xl">👑</div>
                <div className="flex-1">
                  <div className="text-sm font-bold">Passez Premium</div>
                  <div className="text-[11px] opacity-90">Déblocages illimités, badge Pro, boost…</div>
                </div>
                <ChevronRight size={18} />
              </div>
            </Link>
          </div>
        )}



        {/* Stats — only for logged-in users */}
        {store.isLoggedIn && (
          <div className="px-4 mt-4">
            <div className="grid grid-cols-3 gap-2">
              {[
                { label: t("nav.favorites"), value: store.favoriteWorkers.size + store.favoriteCompanies.size, icon: "❤️" },
                { label: t("pro.requests"), value: 3, icon: "📩" },
                { label: t("company.reviews"), value: 7, icon: "⭐" },
              ].map((s) => (
                <div key={s.label} className="bg-card rounded-xl tc-shadow-card p-3 text-center">
                  <span className="text-xl">{s.icon}</span>
                  <p className="text-lg font-bold mt-1">{s.value}</p>
                  <p className="text-[10px] text-muted-foreground">{s.label}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {!store.isLoggedIn && (
          <div className="px-4 mt-5">
            <div className="bg-gradient-brand-soft rounded-2xl p-4 text-center">
              <p className="text-sm font-semibold">🔐 Compte requis</p>
              <p className="text-xs text-muted-foreground mt-1 mb-3">
                Créez un compte gratuit pour gérer votre profil, recevoir des notifications et plus encore.
              </p>
              <Link
                to="/login"
                className="inline-block px-4 py-2 rounded-xl bg-gradient-brand text-primary-foreground text-xs font-semibold tc-shadow-brand"
              >
                {t("profile.login")}
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function HelpAndDiscoveryCard() {
  const [enabled, setEnabled] = useState(!isCoachDisabled());
  function handleReset() {
    resetCoach();
    toast.success("Guides réinitialisés — ils réapparaîtront progressivement.");
  }
  return (
    <div className="mt-3 bg-card rounded-2xl tc-shadow-card overflow-hidden">
      <div className="flex items-center gap-3 px-4 py-3.5">
        <div className="w-9 h-9 rounded-xl bg-primary/10 text-primary flex items-center justify-center">
          <Lightbulb size={18} />
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-sm font-medium leading-tight">Aide & découverte</p>
          <p className="text-[11px] text-muted-foreground mt-0.5 leading-snug">
            Conseils intelligents et discrets pour découvrir les fonctionnalités.
          </p>
        </div>
        <Switch
          checked={enabled}
          onCheckedChange={(v) => { setEnabled(!!v); setCoachDisabled(!v); }}
          aria-label="Activer les conseils intelligents"
        />
      </div>
      <button
        type="button"
        onClick={handleReset}
        className="w-full flex items-center gap-3 px-4 py-3 border-t border-border/60 active:bg-secondary transition-colors"
      >
        <RotateCcw size={16} className="text-muted-foreground" />
        <span className="flex-1 text-start text-xs font-medium text-foreground">
          Revoir les tutoriels
        </span>
      </button>
    </div>
  );
}

function FeatureGlossaryCard() {
  const items: Array<{ id: string; label: string; description: string; emoji: string }> = [
    { id: "glossary.search",       emoji: "🔍", label: "Recherche intelligente",  description: "Comprend français, arabe et dialecte tunisien — même avec fautes ou mots mélangés." },
    { id: "glossary.voice",        emoji: "🎤", label: "Recherche vocale (Daggech)", description: "Lancez une recherche à la voix. Dites « Daggech » + votre besoin." },
    { id: "glossary.categories",   emoji: "📂", label: "Catégories de services", description: "Métiers locaux (plombier, dahen, kahrabaji…) traduits dans votre langue." },
    { id: "glossary.publish",      emoji: "📩", label: "Création de demande",     description: "Décrivez votre besoin + photos. Les artisans qualifiés répondent rapidement." },
    { id: "glossary.location",     emoji: "📍", label: "Localisation intelligente", description: "Détection auto de votre ville pour les pros à proximité." },
    { id: "glossary.chat",         emoji: "💬", label: "Messagerie client ↔ artisan", description: "Discutez directement, partagez photos et confirmez les détails en un fil." },
    { id: "glossary.notifs",       emoji: "🔔", label: "Notifications",           description: "Réponses, devis, rappels de rendez-vous — en temps réel, désactivables." },
    { id: "glossary.profile",      emoji: "🧑", label: "Profil utilisateur",      description: "Photo, ville, langue, rôle (client / artisan / entreprise), confidentialité." },
    { id: "glossary.listen",       emoji: "📡", label: "Mode écoute permanente",  description: "Écoute du mot-clé « Daggech » en arrière-plan. Coupée à la fermeture de l'app." },
    { id: "glossary.filters",      emoji: "🧠", label: "Filtres intelligents",    description: "Proximité, vérifiés, disponibles, sponsorisés, note minimale, type." },
    { id: "glossary.upload",       emoji: "📷", label: "Upload médias",           description: "Photos et vidéos compressées, sécurisées et liées à votre demande/profil." },
    { id: "glossary.cloud",        emoji: "☁️", label: "Sauvegarde cloud",        description: "Vos données et médias sont synchronisés en sécurité sur le cloud." },
    { id: "glossary.offline",      emoji: "🔄", label: "Mode offline / online",   description: "L'app fonctionne en hors-ligne ; les actions se synchronisent au retour du réseau." },
    { id: "glossary.tracking",     emoji: "🚀", label: "Suivi du statut des demandes", description: "Suivez chaque étape : envoyée, vue, réponses reçues, acceptée, terminée." },
  ];

  return (
    <div className="mt-3 bg-card rounded-2xl tc-shadow-card overflow-hidden">
      <div className="px-4 py-3 border-b border-border/60">
        <p className="text-sm font-medium">À propos des fonctionnalités</p>
        <p className="text-[11px] text-muted-foreground mt-0.5">
          Touche un « ? » pour voir une courte démonstration. Fermable à tout moment.
        </p>
      </div>
      <ul className="divide-y divide-border/60">
        {items.map((it) => (
          <li key={it.id} className="flex items-center gap-3 px-4 py-2.5">
            <span aria-hidden="true" className="text-base leading-none w-6 text-center">{it.emoji}</span>
            <span className="flex-1 text-xs font-medium text-foreground/90 truncate">{it.label}</span>
            <FeatureHint id={it.id} label={`${it.emoji} ${it.label}`} description={it.description} />
          </li>
        ))}
      </ul>
    </div>
  );
}


