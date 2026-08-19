import { createFileRoute, Link, useNavigate, useRouter } from "@tanstack/react-router";
import { useState } from "react";
import { ArrowLeft, Mail, Lock, User, Phone, Loader2, MapPin, Briefcase, DollarSign, Users, Clock, Building2 } from "lucide-react";
import { GoogleRoleSelector } from "@/components/GoogleRoleSelector";
import { toast } from "sonner";
import { useAuth, type UserRole } from "@/integrations/firebase/auth-context";
import { getFirebaseAuth } from "@/integrations/firebase/client";
import { firebaseErrorToMessage } from "@/integrations/firebase/errors";
import { Button } from "@/components/ui/button";
import { useT } from "@/i18n/useT";
import { categoryList } from "@/data/workers";
import { upsertCompany, upsertWorker } from "@/integrations/firebase/services";

export const Route = createFileRoute("/login")({
  component: LoginPage,
  validateSearch: (search: Record<string, unknown>) => ({
    mode: (search.mode === "signup" || search.mode === "phone" ? search.mode : "signin") as Mode,
    role: (search.role === "worker" || search.role === "company" ? search.role : "client") as UserRole,
  }),
  head: () => ({ meta: [{ title: "Connexion — Travail Connect" }] }),
});

type Mode = "signin" | "signup" | "phone";

function LoginPage() {
  const auth = useAuth();
  const navigate = useNavigate();
  const router = useRouter();
  const t = useT();
  const search = Route.useSearch();
  const [mode, setMode] = useState<Mode>(search.mode);
  const [loading, setLoading] = useState(false);

  // Common
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPwd, setConfirmPwd] = useState("");
  const [name, setName] = useState("");
  const [role, setRole] = useState<UserRole>(search.role);
  const [phoneVal, setPhoneVal] = useState("");
  const [city, setCity] = useState("");

  // Worker fields
  const [profession, setProfession] = useState("");
  const [category, setCategory] = useState("");
  const [experience, setExperience] = useState("");
  const [hourlyRate, setHourlyRate] = useState("");
  const [bio, setBio] = useState("");
  const [skills, setSkills] = useState("");
  const [available, setAvailable] = useState(true);

  // Company fields
  const [companyName, setCompanyName] = useState("");
  const [yearsExperience, setYearsExperience] = useState("");
  const [teamSize, setTeamSize] = useState("");
  const [description, setDescription] = useState("");
  const [responseTime, setResponseTime] = useState("");
  const [priceRange, setPriceRange] = useState("");

  // Phone auth
  const [smsCode, setSmsCode] = useState("");
  const [confirmation, setConfirmation] = useState<Awaited<ReturnType<typeof auth.startPhoneSignIn>> | null>(null);

  function buildDefaultAvatar(targetRole: UserRole) {
    const seed = `${targetRole}${Date.now()}`;
    return `https://api.dicebear.com/9.x/personas/svg?seed=${encodeURIComponent(seed)}`;
  }

  const goBack = () => {
    if (typeof window !== "undefined" && window.history.length > 1) router.history.back();
    else navigate({ to: "/" });
  };

  async function handleEmailSignIn(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      await auth.signInWithEmail(email.trim(), password);
      toast.success("Connexion réussie");
      const isAdmin =
        email.trim().toLowerCase() === "admin@travailconnect.com" ||
        auth.profile?.role === "admin";
      navigate({ to: isAdmin ? "/admin" : "/profile" });
    } catch (err) {
      toast.error(firebaseErrorToMessage(err));
    } finally {
      setLoading(false);
    }
  }

  function buildProfilePatch() {
    const avatar = buildDefaultAvatar(role);
    const base = {
      displayName: name.trim() || email.split("@")[0] || "",
      email: email.trim(),
      phone: phoneVal.trim() || "",
      city: city.trim() || "",
      role,
      avatar,
      bio: "",
      acceptNotifications: true,
      showPhone: true,
      showLocation: true,
      showEmail: false,
      favoriteWorkers: [],
      favoriteCompanies: [],
      portfolio: [],
      fcmTokens: [],
      notificationGenerated: true,
    };
    if (role === "worker") {
      return {
        ...base,
        bio: bio.trim() || "",
        profession: profession.trim() || "",
        category: category || "",
        experience: experience ? Number(experience) : 0,
        hourlyRate: hourlyRate ? Number(hourlyRate) : 0,
        skills: skills ? skills.split(",").map((s) => s.trim()).filter(Boolean) : [],
        available,
        companyName: "",
        teamSize: 0,
        yearsExperience: 0,
        responseTime: "",
        priceRange: "",
        description: "",
      };
    }
    if (role === "company") {
      return {
        ...base,
        companyName: companyName.trim() || "",
        category: category || "",
        yearsExperience: yearsExperience ? Number(yearsExperience) : 0,
        teamSize: teamSize ? Number(teamSize) : 1,
        description: description.trim() || "",
        responseTime: responseTime.trim() || "",
        priceRange: priceRange.trim() || "",
        // worker fields set to defaults
        profession: "",
        experience: 0,
        hourlyRate: 0,
        skills: [],
        available: true,
      };
    }
    // client
    return {
      ...base,
      profession: "",
      category: "",
      experience: 0,
      hourlyRate: 0,
      skills: [],
      available: false,
      companyName: "",
      teamSize: 0,
      yearsExperience: 0,
      responseTime: "",
      priceRange: "",
      description: "",
    };
  }

  async function persistRoleCollection(uid: string, patch: ReturnType<typeof buildProfilePatch>) {
    if (patch.role === "worker") {
      await upsertWorker({
        id: uid,
        name: patch.displayName,
        profession: patch.profession || "",
        category: patch.category || "",
        city: patch.city || "Tunisie",
        rating: 0,
        reviewsCount: 0,
        experience: Number(patch.experience) || 0,
        hourlyRate: Number(patch.hourlyRate) || 0,
        available: patch.available ?? true,
        verified: false,
        phone: patch.phone || "",
        avatar: patch.avatar || buildDefaultAvatar("worker"),
        skills: Array.isArray(patch.skills) ? patch.skills : [],
        portfolio: Array.isArray(patch.portfolio) ? patch.portfolio : [],
        bio: patch.bio || "",
      });
      return;
    }
    if (patch.role === "company") {
      await upsertCompany({
        id: uid,
        name: patch.companyName || patch.displayName,
        logo: patch.avatar || buildDefaultAvatar("company"),
        cover: (Array.isArray(patch.portfolio) && patch.portfolio[0]) || `https://picsum.photos/seed/${uid}/800/400`,
        category: patch.category || "",
        city: patch.city || "Tunisie",
        rating: 0,
        reviewsCount: 0,
        yearsExperience: Number(patch.yearsExperience) || 0,
        teamSize: Number(patch.teamSize) || 0,
        available: true,
        responseTime: patch.responseTime || "",
        priceRange: patch.priceRange || "",
        verified: false,
        phone: patch.phone || "",
        description: patch.description || "",
        services: [],
        portfolio: Array.isArray(patch.portfolio) ? patch.portfolio : [],
      });
    }
  }

  async function handleEmailSignUp(e: React.FormEvent) {
    e.preventDefault();
    if (password.length < 6) { toast.error("Le mot de passe doit contenir au moins 6 caractères"); return; }
    if (password !== confirmPwd) { toast.error("Les mots de passe ne correspondent pas"); return; }
    if (role === "worker" && (!profession.trim() || !category)) { toast.error("Profession et catégorie sont obligatoires pour un artisan"); return; }
    if (role === "company" && (!companyName.trim() || !category)) { toast.error("Nom d'entreprise et catégorie sont obligatoires"); return; }
    setLoading(true);
    try {
      const finalName = name.trim() || email.split("@")[0];
      const patch = buildProfilePatch();
      await auth.signUpWithEmail(email.trim(), password, {
        name: finalName,
        role,
        phone: phoneVal.trim(),
        city: city.trim(),
        profile: patch,
      });
      await auth.updateUserProfile(patch);
      const currentUid = auth.user?.uid ?? getFirebaseAuth().currentUser?.uid;
      if (currentUid) {
        await persistRoleCollection(currentUid, patch);
      }
      toast.success("Compte créé avec succès !");
      navigate({ to: "/" });
    } catch (err) {
      toast.error(firebaseErrorToMessage(err));
    } finally {
      setLoading(false);
    }
  }

  const [showRoleSelector, setShowRoleSelector] = useState(false);
  const [googlePending, setGooglePending] = useState(false);

  async function handleGoogle() {
    if (mode === "signin") {
      setLoading(true);
      try {
        await auth.signInWithGoogle();
        toast.success("Connexion réussie");
        navigate({ to: "/" });
      } catch (err) {
        toast.error(firebaseErrorToMessage(err));
      } finally {
        setLoading(false);
      }
    } else {
      setShowRoleSelector(true);
    }
  }

  async function handleGoogleWithRole(selectedRole: UserRole) {
    setGooglePending(true);
    try {
      await auth.signInWithGoogle({ role: selectedRole });
      toast.success("Connexion réussie");
      setShowRoleSelector(false);
      navigate({ to: selectedRole === "client" ? "/" : "/profile/complete" });
    } catch (err) {
      toast.error(firebaseErrorToMessage(err));
    } finally {
      setGooglePending(false);
    }
  }

  async function handleSendCode(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      const normalized = phoneVal.replace(/\s/g, "");
      const e164 = normalized.startsWith("+") ? normalized : `+216${normalized.replace(/^0/, "")}`;
      const conf = await auth.startPhoneSignIn(e164, "recaptcha-container");
      setConfirmation(conf);
      toast.success("Code SMS envoyé");
    } catch (err) {
      toast.error(firebaseErrorToMessage(err));
    } finally {
      setLoading(false);
    }
  }

  async function handleConfirmCode(e: React.FormEvent) {
    e.preventDefault();
    if (!confirmation) return;
    setLoading(true);
    try {
      await auth.confirmPhoneCode(confirmation, smsCode.trim(), { role, phone: phoneVal });
      const patch = buildProfilePatch();
      await auth.updateUserProfile(patch);
      const currentUid = auth.user?.uid ?? getFirebaseAuth().currentUser?.uid;
      if (currentUid) {
        await persistRoleCollection(currentUid, patch);
      }
      toast.success("Connexion réussie");
      navigate({ to: "/" });
    } catch (err) {
      toast.error(firebaseErrorToMessage(err));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen pb-20">
      <div className="sticky top-0 z-40 bg-card/95 backdrop-blur-md border-b border-border">
        <div className="max-w-lg mx-auto flex items-center gap-3 px-4 py-3">
          <button onClick={goBack} className="p-1 -ml-1" aria-label="Retour">
            <ArrowLeft size={22} />
          </button>
          <h1 className="text-lg font-bold flex-1">
            {mode === "signin" ? "Connexion" : mode === "signup" ? "Créer un compte" : "Connexion par téléphone"}
          </h1>
        </div>
      </div>

      <div className="max-w-lg mx-auto px-4 mt-6">
        {!auth.configured && (
          <div className="mb-4 p-3 rounded-xl bg-destructive/10 border border-destructive/30 text-xs text-destructive">
            Firebase n'est pas configuré. Ajoutez vos clés <code>VITE_FIREBASE_*</code> dans <code>.env</code>.
          </div>
        )}

        <div className="grid grid-cols-3 gap-1 p-1 bg-secondary rounded-xl mb-5">
          {(["signin", "signup", "phone"] as const).map((m) => (
            <button
              key={m}
              onClick={() => setMode(m)}
              className={`py-2 text-xs font-semibold rounded-lg transition-colors ${
                mode === m ? "bg-card tc-shadow-card" : "text-muted-foreground"
              }`}
            >
              {m === "signin" ? "Connexion" : m === "signup" ? "Inscription" : "📱 SMS"}
            </button>
          ))}
        </div>

        {/* Role picker */}
        {mode !== "signin" && (
          <div className="mb-4">
            <label className="text-xs font-semibold mb-1.5 block">{t("auth.chooseRole")}</label>
            <div className="grid grid-cols-3 gap-2">
              {(["client", "worker", "company"] as const).map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => setRole(r)}
                  className={`p-2.5 rounded-xl border-2 text-start transition-all ${
                    role === r ? "border-primary bg-primary/5" : "border-border bg-card"
                  }`}
                >
                  <div className="text-xs font-semibold">
                    {r === "client" ? t("auth.roleClient") : r === "worker" ? t("auth.roleWorker") : t("auth.roleCompany")}
                  </div>
                  <div className="text-[10px] text-muted-foreground mt-0.5">
                    {r === "client" ? t("auth.roleClientHint") : r === "worker" ? t("auth.roleWorkerHint") : t("auth.roleCompanyHint")}
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* SIGN IN */}
        {mode === "signin" && (
          <form onSubmit={handleEmailSignIn} className="space-y-3">
            <Field icon={<Mail size={16} />} type="email" placeholder="email@example.com" value={email} onChange={setEmail} />
            <Field icon={<Lock size={16} />} type="password" placeholder="Mot de passe" value={password} onChange={setPassword} />
            <Button type="submit" disabled={loading} className="w-full bg-gradient-brand text-primary-foreground hover:opacity-95">
              {loading ? <Loader2 className="animate-spin" size={16} /> : "Se connecter"}
            </Button>
          </form>
        )}

        {/* SIGN UP */}
        {mode === "signup" && (
          <form onSubmit={handleEmailSignUp} className="space-y-3">
            {/* Common fields */}
            <Field icon={<User size={16} />} placeholder={role === "company" ? "Nom du contact" : "Nom complet *"} value={name} onChange={setName} />
            <Field icon={<Mail size={16} />} type="email" placeholder="email@example.com *" value={email} onChange={setEmail} />
            <Field icon={<Lock size={16} />} type="password" placeholder="Mot de passe (min 6) *" value={password} onChange={setPassword} />
            <Field icon={<Lock size={16} />} type="password" placeholder="Confirmer le mot de passe *" value={confirmPwd} onChange={setConfirmPwd} />
            <Field icon={<Phone size={16} />} type="tel" placeholder="Téléphone (+216...)" value={phoneVal} onChange={setPhoneVal} required={false} />
            <Field icon={<MapPin size={16} />} placeholder="Ville" value={city} onChange={setCity} required={false} />

            {/* Worker-specific fields */}
            {role === "worker" && (
              <div className="bg-secondary/50 rounded-xl p-3 space-y-3">
                <p className="text-xs font-bold text-foreground/80">👷 Informations artisan</p>
                <Field icon={<Briefcase size={16} />} placeholder="Profession * (ex: Plombier)" value={profession} onChange={setProfession} />
                <div>
                  <label className="text-[11px] font-semibold mb-1 block">Catégorie *</label>
                  <div className="flex gap-1.5 overflow-x-auto hide-scrollbar pb-1">
                    {categoryList.map((c) => (
                      <button
                        key={c.name}
                        type="button"
                        onClick={() => setCategory(c.name)}
                        className={`shrink-0 px-2.5 py-1 rounded-full text-[11px] font-medium transition-all ${
                          category === c.name ? "bg-primary text-primary-foreground" : "bg-card text-muted-foreground border border-border"
                        }`}
                      >
                        {c.emoji} {c.name}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <Field icon={<Clock size={16} />} type="number" placeholder="Années exp." value={experience} onChange={setExperience} required={false} />
                  <Field icon={<DollarSign size={16} />} type="number" placeholder="Tarif/h (DT)" value={hourlyRate} onChange={setHourlyRate} required={false} />
                </div>
                <Field placeholder="Compétences (séparées par ,)" value={skills} onChange={setSkills} required={false} />
                <div>
                  <textarea
                    placeholder="Bio / description..."
                    value={bio}
                    onChange={(e) => setBio(e.target.value)}
                    maxLength={500}
                    className="w-full h-20 p-3 rounded-xl border border-input bg-background text-sm resize-none focus:outline-none focus:ring-2 focus:ring-primary/30"
                  />
                </div>
                <label className="flex items-center gap-2 text-xs">
                  <input type="checkbox" checked={available} onChange={(e) => setAvailable(e.target.checked)} className="w-4 h-4" />
                  Disponible pour de nouveaux projets
                </label>
              </div>
            )}

            {/* Company-specific fields */}
            {role === "company" && (
              <div className="bg-secondary/50 rounded-xl p-3 space-y-3">
                <p className="text-xs font-bold text-foreground/80">🏢 Informations entreprise</p>
                <Field icon={<Building2 size={16} />} placeholder="Nom de l'entreprise *" value={companyName} onChange={setCompanyName} />
                <div>
                  <label className="text-[11px] font-semibold mb-1 block">Catégorie *</label>
                  <div className="flex gap-1.5 overflow-x-auto hide-scrollbar pb-1">
                    {categoryList.map((c) => (
                      <button
                        key={c.name}
                        type="button"
                        onClick={() => setCategory(c.name)}
                        className={`shrink-0 px-2.5 py-1 rounded-full text-[11px] font-medium transition-all ${
                          category === c.name ? "bg-primary text-primary-foreground" : "bg-card text-muted-foreground border border-border"
                        }`}
                      >
                        {c.emoji} {c.name}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <Field icon={<Clock size={16} />} type="number" placeholder="Années exp." value={yearsExperience} onChange={setYearsExperience} required={false} />
                  <Field icon={<Users size={16} />} type="number" placeholder="Taille équipe" value={teamSize} onChange={setTeamSize} required={false} />
                </div>
                <Field placeholder="Temps de réponse (ex: 24h)" value={responseTime} onChange={setResponseTime} required={false} />
                <Field placeholder="Fourchette prix (ex: 50-200 DT)" value={priceRange} onChange={setPriceRange} required={false} />
                <div>
                  <textarea
                    placeholder="Description de l'entreprise..."
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    maxLength={500}
                    className="w-full h-20 p-3 rounded-xl border border-input bg-background text-sm resize-none focus:outline-none focus:ring-2 focus:ring-primary/30"
                  />
                </div>
              </div>
            )}

            <Button type="submit" disabled={loading} className="w-full bg-gradient-brand text-primary-foreground hover:opacity-95">
              {loading ? <Loader2 className="animate-spin" size={16} /> : "Créer le compte"}
            </Button>
          </form>
        )}

        {/* PHONE */}
        {mode === "phone" && (
          <div className="space-y-3">
            {/* Role-specific fields for phone signup */}
            {!confirmation && (
              <>
                <Field icon={<User size={16} />} placeholder="Nom complet" value={name} onChange={setName} required={false} />
                <Field icon={<MapPin size={16} />} placeholder="Ville" value={city} onChange={setCity} required={false} />

                {role === "worker" && (
                  <div className="bg-secondary/50 rounded-xl p-3 space-y-3">
                    <p className="text-xs font-bold text-foreground/80">👷 Informations artisan</p>
                    <Field icon={<Briefcase size={16} />} placeholder="Profession *" value={profession} onChange={setProfession} />
                    <div>
                      <label className="text-[11px] font-semibold mb-1 block">Catégorie *</label>
                      <div className="flex gap-1.5 overflow-x-auto hide-scrollbar pb-1">
                        {categoryList.map((c) => (
                          <button key={c.name} type="button" onClick={() => setCategory(c.name)}
                            className={`shrink-0 px-2.5 py-1 rounded-full text-[11px] font-medium transition-all ${
                              category === c.name ? "bg-primary text-primary-foreground" : "bg-card text-muted-foreground border border-border"
                            }`}
                          >{c.emoji} {c.name}</button>
                        ))}
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <Field type="number" placeholder="Années exp." value={experience} onChange={setExperience} required={false} />
                      <Field type="number" placeholder="Tarif/h (DT)" value={hourlyRate} onChange={setHourlyRate} required={false} />
                    </div>
                  </div>
                )}

                {role === "company" && (
                  <div className="bg-secondary/50 rounded-xl p-3 space-y-3">
                    <p className="text-xs font-bold text-foreground/80">🏢 Informations entreprise</p>
                    <Field icon={<Building2 size={16} />} placeholder="Nom entreprise *" value={companyName} onChange={setCompanyName} />
                    <div>
                      <label className="text-[11px] font-semibold mb-1 block">Catégorie *</label>
                      <div className="flex gap-1.5 overflow-x-auto hide-scrollbar pb-1">
                        {categoryList.map((c) => (
                          <button key={c.name} type="button" onClick={() => setCategory(c.name)}
                            className={`shrink-0 px-2.5 py-1 rounded-full text-[11px] font-medium transition-all ${
                              category === c.name ? "bg-primary text-primary-foreground" : "bg-card text-muted-foreground border border-border"
                            }`}
                          >{c.emoji} {c.name}</button>
                        ))}
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <Field type="number" placeholder="Années exp." value={yearsExperience} onChange={setYearsExperience} required={false} />
                      <Field type="number" placeholder="Taille équipe" value={teamSize} onChange={setTeamSize} required={false} />
                    </div>
                  </div>
                )}
              </>
            )}

            {!confirmation ? (
              <form onSubmit={handleSendCode} className="space-y-3">
                <Field icon={<Phone size={16} />} type="tel" placeholder="+216 55 123 456" value={phoneVal} onChange={setPhoneVal} />
                <Button type="submit" disabled={loading} className="w-full bg-gradient-brand text-primary-foreground hover:opacity-95">
                  {loading ? <Loader2 className="animate-spin" size={16} /> : "Recevoir un code SMS"}
                </Button>
              </form>
            ) : (
              <form onSubmit={handleConfirmCode} className="space-y-3">
                <Field placeholder="Code SMS à 6 chiffres" value={smsCode} onChange={setSmsCode} />
                <Button type="submit" disabled={loading} className="w-full bg-gradient-brand text-primary-foreground hover:opacity-95">
                  {loading ? <Loader2 className="animate-spin" size={16} /> : "Vérifier le code"}
                </Button>
                <button type="button" onClick={() => setConfirmation(null)} className="w-full text-xs text-muted-foreground">
                  Renvoyer un code
                </button>
              </form>
            )}
            <div id="recaptcha-container" />
          </div>
        )}

        {mode !== "phone" && (
          <>
            <div className="my-5 flex items-center gap-3 text-xs text-muted-foreground">
              <span className="flex-1 h-px bg-border" /> ou <span className="flex-1 h-px bg-border" />
            </div>
            <button
              onClick={handleGoogle}
              disabled={loading}
              className="w-full flex items-center justify-center gap-2 h-11 rounded-xl bg-card border border-border text-sm font-medium active:scale-[0.98] transition-transform disabled:opacity-50"
            >
              <GoogleIcon /> Continuer avec Google
            </button>
          </>
        )}

        <p className="mt-6 text-center text-xs text-muted-foreground">
          En continuant, vous acceptez nos{" "}
          <Link to="/terms" className="text-primary underline font-medium">conditions générales</Link>
          {" "}et notre{" "}
          <Link to="/privacy" className="text-primary underline font-medium">politique de confidentialité</Link>.
        </p>
      </div>

      {showRoleSelector && <GoogleRoleSelector onSelect={handleGoogleWithRole} />}
    </div>
  );
}

function Field(props: {
  icon?: React.ReactNode;
  type?: string;
  placeholder: string;
  value: string;
  onChange: (v: string) => void;
  required?: boolean;
}) {
  const isRequired = props.required !== false;
  return (
    <div className="relative">
      {props.icon && (
        <span className="absolute start-3 top-1/2 -translate-y-1/2 text-muted-foreground">{props.icon}</span>
      )}
      <input
        type={props.type ?? "text"}
        value={props.value}
        onChange={(e) => props.onChange(e.target.value)}
        placeholder={props.placeholder}
        className={`w-full h-11 ${props.icon ? "ps-10" : "ps-3"} pe-3 rounded-xl border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary/30`}
        required={isRequired}
      />
    </div>
  );
}

function GoogleIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 48 48" aria-hidden="true">
      <path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.4 29.3 35.5 24 35.5c-6.3 0-11.5-5.2-11.5-11.5S17.7 12.5 24 12.5c2.9 0 5.6 1.1 7.6 2.9l5.7-5.7C33.6 6.4 29 4.5 24 4.5 13.2 4.5 4.5 13.2 4.5 24S13.2 43.5 24 43.5c10.7 0 19.2-7.7 19.2-19.5 0-1.2-.1-2.3-.6-3.5z"/>
      <path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 16 19 12.5 24 12.5c2.9 0 5.6 1.1 7.6 2.9l5.7-5.7C33.6 6.4 29 4.5 24 4.5 16.3 4.5 9.7 8.6 6.3 14.7z"/>
      <path fill="#4CAF50" d="M24 43.5c5 0 9.5-1.9 12.9-5l-6-5c-1.9 1.4-4.3 2.2-6.9 2.2-5.3 0-9.7-3.1-11.3-7.5l-6.5 5C9.5 39.3 16.2 43.5 24 43.5z"/>
      <path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.3-2.4 4.3-4.5 5.6l6 5c-.4.4 6.7-4.9 6.7-14.6 0-1.2-.1-2.3-.4-3.5z"/>
    </svg>
  );
}
