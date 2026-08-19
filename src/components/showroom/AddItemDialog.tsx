/**
 * Dialogue universel d'ajout d'item à une section du showroom société.
 * - Rend dynamiquement le bon formulaire selon `section`.
 * - Upload média via Cloudinary si configuré, sinon fallback base64 local.
 * - Persiste via `addShowroomItem` si Firebase configuré, sinon retourne l'item
 *   au parent qui l'ajoute à un state local.
 */
import { useState } from "react";
import { X, Upload, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { z } from "zod";
import { uploadImage, uploadVideo, isCloudinaryConfigured } from "@/integrations/cloudinary/upload";
import { isFirebaseConfigured } from "@/integrations/firebase/client";
import { addShowroomItem, updateShowroomItem, type ShowroomSection, SECTION_LABELS } from "@/lib/showroom-items";

type Props = {
  open: boolean;
  section: ShowroomSection;
  companyId: string;
  ownerUid?: string | null;
  /** If provided, dialog runs in edit mode. */
  existing?: { itemId: string; data: Record<string, unknown> } | null;
  onClose: () => void;
  /** Callback en cas d'ajout local (Firebase non configuré). */
  onLocalAdd?: (data: Record<string, unknown>) => void;
};

function fileToBase64(file: File): Promise<string> {
  return new Promise((res, rej) => {
    const r = new FileReader();
    r.onload = () => res(String(r.result));
    r.onerror = () => rej(new Error("Lecture du fichier impossible"));
    r.readAsDataURL(file);
  });
}

async function pickImage(file: File): Promise<string> {
  if (isCloudinaryConfigured) {
    const r = await uploadImage(file, { folder: "showroom" });
    return r.url;
  }
  return fileToBase64(file);
}
async function pickVideo(file: File): Promise<string> {
  if (isCloudinaryConfigured) {
    const r = await uploadVideo(file, { folder: "showroom" });
    return r.url;
  }
  return fileToBase64(file);
}

// ── Schémas Zod par section ────────────────────────────────────────────────
const productSchema = z.object({
  title: z.string().trim().min(1, "Titre requis").max(120),
  description: z.string().trim().max(500).default(""),
  price: z.coerce.number().min(0).max(1_000_000).default(0),
  image: z.string().min(1, "Image requise"),
});
const promoSchema = z.object({
  title: z.string().trim().min(1).max(120),
  discount: z.coerce.number().min(0).max(100),
  stock: z.coerce.number().min(0).max(1_000_000).default(0),
  endsAt: z.string().min(1, "Date requise"),
  image: z.string().min(1, "Image requise"),
});
const trainingSchema = z.object({
  title: z.string().trim().min(1).max(120),
  description: z.string().trim().max(500).default(""),
  duration: z.string().min(1).max(40),
  date: z.string().min(1, "Date requise"),
  participants: z.coerce.number().min(0).max(1000).default(0),
  certificate: z.boolean().default(false),
  image: z.string().min(1, "Image requise"),
});
const reelSchema = z.object({
  title: z.string().trim().min(1).max(120),
  duration: z.string().min(1).max(10).default("0:30"),
  poster: z.string().min(1, "Aperçu requis"),
  video: z.string().optional(),
});
const baSchema = z.object({
  title: z.string().trim().min(1).max(120),
  location: z.string().trim().max(80).default(""),
  before: z.string().min(1, "Photo Avant requise"),
  after: z.string().min(1, "Photo Après requise"),
});
const sampleSchema = z.object({
  title: z.string().trim().min(1).max(120),
  description: z.string().trim().max(500).default(""),
  image: z.string().min(1, "Image requise"),
});
const projectSchema = z.object({
  title: z.string().trim().min(1).max(120),
  location: z.string().trim().max(80).default(""),
  image: z.string().min(1, "Image requise"),
  productsCsv: z.string().default(""),
  partnersCsv: z.string().default(""),
});
const toolSchema = z.object({
  title: z.string().trim().min(1).max(120),
  description: z.string().trim().max(500).default(""),
  icon: z.string().trim().max(4).default("🛠️"),
  kind: z.enum(["paint-calc", "tile-calc", "plumbing-est", "material-est"]).default("material-est"),
});
const feedSchema = z.object({
  title: z.string().trim().min(1).max(120),
  tag: z.string().trim().max(20).default("Post"),
  image: z.string().min(1, "Image requise"),
  kind: z.enum(["post", "product", "promo", "training", "reel"]).default("post"),
});

export function AddItemDialog({ open, section, companyId, ownerUid, existing, onClose, onLocalAdd }: Props) {
  const isEdit = Boolean(existing?.itemId);
  const [form, setForm] = useState<Record<string, unknown>>(() => {
    if (!existing) return {};
    const d = { ...existing.data };
    // promotions: convert ISO back to yyyy-mm-dd for the date input
    if (typeof d.endsAt === "string" && d.endsAt.includes("T")) {
      d.endsAt = d.endsAt.slice(0, 10);
    }
    // projects: convert arrays back to CSV
    if (Array.isArray(d.products)) d.productsCsv = (d.products as string[]).join(", ");
    if (Array.isArray(d.partners)) d.partnersCsv = (d.partners as string[]).join(", ");
    return d;
  });
  const [busy, setBusy] = useState(false);
  const [uploading, setUploading] = useState<string | null>(null);

  if (!open) return null;

  function set<K extends string>(key: K, value: unknown) {
    setForm((f) => ({ ...f, [key]: value }));
  }

  async function handleFile(key: string, file: File | null | undefined, kind: "image" | "video") {
    if (!file) return;
    setUploading(key);
    try {
      const url = kind === "image" ? await pickImage(file) : await pickVideo(file);
      set(key, url);
    } catch (e) {
      toast.error((e as Error).message);
    } finally {
      setUploading(null);
    }
  }

  async function handleSubmit() {
    setBusy(true);
    try {
      let data: Record<string, unknown>;
      switch (section) {
        case "products":
        case "newProducts":
          data = productSchema.parse(form);
          if (section === "newProducts") (data as Record<string, unknown>).badge = "new";
          break;
        case "promotions":
          data = promoSchema.parse(form);
          (data as Record<string, unknown>).endsAt = new Date((data as { endsAt: string }).endsAt).toISOString();
          break;
        case "trainings":
          data = trainingSchema.parse(form);
          break;
        case "reels": {
          const p = reelSchema.parse(form);
          data = { ...p };
          break;
        }
        case "beforeAfter":
          data = baSchema.parse(form);
          break;
        case "samples":
          data = sampleSchema.parse(form);
          break;
        case "projects": {
          const p = projectSchema.parse(form);
          data = {
            title: p.title, location: p.location, image: p.image,
            products: (p.productsCsv ?? "").split(",").map((s) => s.trim()).filter(Boolean),
            partners: (p.partnersCsv ?? "").split(",").map((s) => s.trim()).filter(Boolean),
          };
          break;
        }
        case "tools":
          data = toolSchema.parse(form);
          break;
        case "feed":
          data = feedSchema.parse(form);
          break;
      }

      if (isEdit && existing) {
        if (isFirebaseConfigured) {
          await updateShowroomItem(companyId, existing.itemId, data);
          toast.success("Modifié ✓");
        } else {
          toast.error("Firebase non configuré — édition non persistée.");
        }
      } else if (isFirebaseConfigured) {
        if (!ownerUid) {
          toast.error("Connectez-vous pour publier (les ajouts anonymes ne sont pas persistés).");
          onLocalAdd?.(data);
        } else {
          await addShowroomItem(companyId, section, data, ownerUid);
          toast.success("Publié ✓ (enregistré dans le cloud)");
        }
      } else {
        onLocalAdd?.(data);
        toast.success("Ajouté localement (Firebase non configuré)");
      }
      setForm({});
      onClose();
    } catch (e) {
      if (e instanceof z.ZodError) toast.error(e.issues[0]?.message ?? "Formulaire invalide");
      else toast.error((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  const get = (k: string) => (form[k] as string | number | boolean | undefined);

  return (
    <div className="fixed inset-0 z-[60] bg-black/55 flex items-end sm:items-center justify-center p-3" onClick={onClose}>
      <div className="bg-card rounded-2xl w-full max-w-md max-h-[88vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
        <div className="sticky top-0 bg-card/95 backdrop-blur px-4 py-3 flex items-center justify-between border-b border-border z-10">
          <h3 className="font-semibold text-sm">{isEdit ? "Modifier" : "Ajouter à"} : {SECTION_LABELS[section]}</h3>
          <button onClick={onClose} className="size-8 rounded-full hover:bg-secondary flex items-center justify-center"><X size={16} /></button>
        </div>
        <div className="p-4 space-y-3">
          {/* Champs communs / variables selon section */}
          {(section === "products" || section === "newProducts" || section === "samples") && (
            <>
              <Field label="Titre" value={get("title") as string} onChange={(v) => set("title", v)} />
              <Field label="Description" value={get("description") as string} onChange={(v) => set("description", v)} textarea />
              {section !== "samples" && (
                <Field label="Prix (DT)" type="number" value={get("price") as number} onChange={(v) => set("price", v)} />
              )}
              <FileField label="Image" url={get("image") as string} uploading={uploading === "image"} onPick={(f) => handleFile("image", f, "image")} accept="image/*" />
            </>
          )}
          {section === "promotions" && (
            <>
              <Field label="Titre" value={get("title") as string} onChange={(v) => set("title", v)} />
              <Field label="Remise %" type="number" value={get("discount") as number} onChange={(v) => set("discount", v)} />
              <Field label="Stock" type="number" value={get("stock") as number} onChange={(v) => set("stock", v)} />
              <Field label="Fin de l'offre" type="date" value={get("endsAt") as string} onChange={(v) => set("endsAt", v)} />
              <FileField label="Image" url={get("image") as string} uploading={uploading === "image"} onPick={(f) => handleFile("image", f, "image")} accept="image/*" />
            </>
          )}
          {section === "trainings" && (
            <>
              <Field label="Titre" value={get("title") as string} onChange={(v) => set("title", v)} />
              <Field label="Description" value={get("description") as string} onChange={(v) => set("description", v)} textarea />
              <Field label="Durée (ex: 2 jours)" value={get("duration") as string} onChange={(v) => set("duration", v)} />
              <Field label="Date" type="date" value={get("date") as string} onChange={(v) => set("date", v)} />
              <Field label="Participants attendus" type="number" value={get("participants") as number} onChange={(v) => set("participants", v)} />
              <label className="flex items-center gap-2 text-xs">
                <input type="checkbox" checked={!!get("certificate")} onChange={(e) => set("certificate", e.target.checked)} />
                Certificat délivré
              </label>
              <FileField label="Image / Visuel" url={get("image") as string} uploading={uploading === "image"} onPick={(f) => handleFile("image", f, "image")} accept="image/*" />
            </>
          )}
          {section === "reels" && (
            <>
              <Field label="Titre du tutoriel" value={get("title") as string} onChange={(v) => set("title", v)} />
              <Field label="Durée (mm:ss)" value={get("duration") as string} onChange={(v) => set("duration", v)} />
              <FileField label="Image d'aperçu (poster)" url={get("poster") as string} uploading={uploading === "poster"} onPick={(f) => handleFile("poster", f, "image")} accept="image/*" />
              <FileField label="Vidéo (optionnel, MP4)" url={get("video") as string} uploading={uploading === "video"} onPick={(f) => handleFile("video", f, "video")} accept="video/*" hint="Max 50 MB" />
            </>
          )}
          {section === "beforeAfter" && (
            <>
              <Field label="Titre du projet" value={get("title") as string} onChange={(v) => set("title", v)} />
              <Field label="Lieu" value={get("location") as string} onChange={(v) => set("location", v)} />
              <FileField label="Photo Avant" url={get("before") as string} uploading={uploading === "before"} onPick={(f) => handleFile("before", f, "image")} accept="image/*" />
              <FileField label="Photo Après" url={get("after") as string} uploading={uploading === "after"} onPick={(f) => handleFile("after", f, "image")} accept="image/*" />
            </>
          )}
          {section === "projects" && (
            <>
              <Field label="Titre" value={get("title") as string} onChange={(v) => set("title", v)} />
              <Field label="Lieu" value={get("location") as string} onChange={(v) => set("location", v)} />
              <FileField label="Image" url={get("image") as string} uploading={uploading === "image"} onPick={(f) => handleFile("image", f, "image")} accept="image/*" />
              <Field label="Produits utilisés (séparés par virgule)" value={get("productsCsv") as string} onChange={(v) => set("productsCsv", v)} />
              <Field label="Partenaires (séparés par virgule)" value={get("partnersCsv") as string} onChange={(v) => set("partnersCsv", v)} />
            </>
          )}
          {section === "tools" && (
            <>
              <Field label="Titre de l'outil" value={get("title") as string} onChange={(v) => set("title", v)} />
              <Field label="Description" value={get("description") as string} onChange={(v) => set("description", v)} textarea />
              <Field label="Émoji icône" value={get("icon") as string} onChange={(v) => set("icon", v)} />
              <label className="block text-xs">
                Type de calcul
                <select value={(get("kind") as string) || "material-est"} onChange={(e) => set("kind", e.target.value)} className="mt-1 w-full h-10 px-3 rounded-xl bg-secondary text-sm">
                  <option value="paint-calc">Calcul peinture</option>
                  <option value="tile-calc">Calcul carreaux</option>
                  <option value="plumbing-est">Estimation plomberie</option>
                  <option value="material-est">Estimation matériaux</option>
                </select>
              </label>
            </>
          )}
          {section === "feed" && (
            <>
              <Field label="Titre" value={get("title") as string} onChange={(v) => set("title", v)} />
              <Field label="Étiquette (Promo / Nouveau / …)" value={get("tag") as string} onChange={(v) => set("tag", v)} />
              <label className="block text-xs">
                Type
                <select value={(get("kind") as string) || "post"} onChange={(e) => set("kind", e.target.value)} className="mt-1 w-full h-10 px-3 rounded-xl bg-secondary text-sm">
                  <option value="post">Publication</option>
                  <option value="product">Produit</option>
                  <option value="promo">Promotion</option>
                  <option value="training">Formation</option>
                  <option value="reel">Tutoriel</option>
                </select>
              </label>
              <FileField label="Image" url={get("image") as string} uploading={uploading === "image"} onPick={(f) => handleFile("image", f, "image")} accept="image/*" />
            </>
          )}

          {!isCloudinaryConfigured && (
            <p className="text-[10px] text-muted-foreground">
              Cloudinary non configuré — les médias sont encodés en base64 localement.
            </p>
          )}
          {!isFirebaseConfigured && (
            <p className="text-[10px] text-muted-foreground">
              Firebase non configuré — l'élément ajouté ne persistera pas après rechargement.
            </p>
          )}

          <button
            onClick={handleSubmit}
            disabled={busy}
            className="w-full h-11 rounded-xl bg-primary text-primary-foreground text-sm font-semibold flex items-center justify-center gap-2 disabled:opacity-60"
          >
            {busy ? <Loader2 size={16} className="animate-spin" /> : null}
            {isEdit ? "Enregistrer" : "Publier"}
          </button>
        </div>
      </div>
    </div>
  );
}

function Field({ label, value, onChange, type = "text", textarea }: {
  label: string; value: string | number | undefined; onChange: (v: string | number) => void;
  type?: string; textarea?: boolean;
}) {
  const v = value ?? "";
  return (
    <label className="block text-xs">
      <span>{label}</span>
      {textarea ? (
        <textarea
          value={v as string}
          onChange={(e) => onChange(e.target.value)}
          className="mt-1 w-full min-h-[72px] px-3 py-2 rounded-xl bg-secondary text-sm resize-y"
        />
      ) : (
        <input
          type={type}
          value={v as string | number}
          onChange={(e) => onChange(type === "number" ? Number(e.target.value) : e.target.value)}
          className="mt-1 w-full h-10 px-3 rounded-xl bg-secondary text-sm"
        />
      )}
    </label>
  );
}

function FileField({ label, url, uploading, onPick, accept, hint }: {
  label: string; url?: string; uploading: boolean;
  onPick: (file: File | undefined) => void; accept: string; hint?: string;
}) {
  return (
    <div className="text-xs">
      <p>{label}</p>
      <label className="mt-1 flex items-center gap-2 h-10 px-3 rounded-xl bg-secondary cursor-pointer">
        {uploading ? <Loader2 size={14} className="animate-spin" /> : <Upload size={14} />}
        <span className="text-xs text-muted-foreground">{uploading ? "Envoi…" : url ? "Remplacer" : "Choisir un fichier"}</span>
        <input type="file" accept={accept} className="hidden" onChange={(e) => onPick(e.target.files?.[0])} />
      </label>
      {hint && <p className="text-[10px] text-muted-foreground mt-0.5">{hint}</p>}
      {url && (
        accept.startsWith("video") ? (
          <video src={url} controls className="mt-2 w-full max-h-32 rounded-lg" />
        ) : (
          <img src={url} alt="" className="mt-2 w-full max-h-32 object-cover rounded-lg" />
        )
      )}
    </div>
  );
}
