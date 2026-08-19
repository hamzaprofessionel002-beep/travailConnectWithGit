/**
 * Showroom Items — CRUD pour les éléments user-générés des sections du showroom.
 * Stockage : Firestore sous-collection `companies/{companyId}/showroom_items/{id}`.
 * Fallback : aucun (en l'absence de Firebase, l'appelant utilise un state local).
 *
 * Chaque doc : { section, data: {...}, ownerUid, createdAt }
 */
import {
  addDoc, collection, deleteDoc, doc, onSnapshot, orderBy, query, serverTimestamp, updateDoc,
} from "firebase/firestore";
import { getDb, isFirebaseConfigured } from "@/integrations/firebase/client";
import type {
  Showroom, ShowroomProduct, Training, Reel, BeforeAfter, Promotion, Sample, Project, Tool, FeedItem,
} from "@/lib/showroom-data";

export type ShowroomSection =
  | "feed" | "products" | "newProducts" | "promotions" | "trainings"
  | "reels" | "beforeAfter" | "samples" | "projects" | "tools";

export interface ShowroomItem {
  id: string;
  section: ShowroomSection;
  data: Record<string, unknown>;
  ownerUid?: string | null;
  createdAt?: number;
}

export function subscribeShowroomItems(
  companyId: string,
  cb: (items: ShowroomItem[]) => void,
): () => void {
  if (!isFirebaseConfigured) return () => {};
  try {
    const ref = collection(getDb(), "companies", companyId, "showroom_items");
    const q = query(ref, orderBy("createdAt", "desc"));
    return onSnapshot(q, (snap) => {
      cb(snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<ShowroomItem, "id">) })));
    }, (err) => { console.warn("subscribeShowroomItems", err); });
  } catch (e) {
    console.warn("subscribeShowroomItems", e);
    return () => {};
  }
}

export async function addShowroomItem(
  companyId: string,
  section: ShowroomSection,
  data: Record<string, unknown>,
  ownerUid?: string | null,
): Promise<string> {
  if (!isFirebaseConfigured) {
    // Caller decides what to do — usually adds to a local state.
    throw new Error("Firebase non configuré : l'élément n'est pas persistant.");
  }
  const ref = await addDoc(collection(getDb(), "companies", companyId, "showroom_items"), {
    section, data, ownerUid: ownerUid ?? null, createdAt: serverTimestamp(),
  });
  return ref.id;
}

export async function removeShowroomItem(companyId: string, itemId: string): Promise<void> {
  if (!isFirebaseConfigured) return;
  await deleteDoc(doc(getDb(), "companies", companyId, "showroom_items", itemId));
}

export async function updateShowroomItem(
  companyId: string,
  itemId: string,
  data: Record<string, unknown>,
): Promise<void> {
  if (!isFirebaseConfigured) {
    throw new Error("Firebase non configuré : modification non persistée.");
  }
  await updateDoc(doc(getDb(), "companies", companyId, "showroom_items", itemId), { data });
}

/**
 * Fusionne les items Firestore dans le Showroom mock pour affichage.
 * Items utilisateur prepended pour qu'ils apparaissent en premier.
 */
export function mergeItemsIntoShowroom(sr: Showroom, items: ShowroomItem[]): Showroom {
  const out: Showroom = { ...sr };
  const bySection = new Map<ShowroomSection, ShowroomItem[]>();
  for (const it of items) {
    if (!bySection.has(it.section)) bySection.set(it.section, []);
    bySection.get(it.section)!.push(it);
  }
  const tag = (id: string) => `user-${id}`;

  for (const [section, list] of bySection.entries()) {
    switch (section) {
      case "products":
      case "newProducts": {
        const mapped: ShowroomProduct[] = list.map((it) => ({
          id: tag(it.id),
          title: String(it.data.title ?? "Sans titre"),
          description: String(it.data.description ?? ""),
          price: Number(it.data.price ?? 0),
          currency: String(it.data.currency ?? "DT"),
          image: String(it.data.image ?? ""),
          available: it.data.available !== false,
          badge: (it.data.badge as ShowroomProduct["badge"]) || (section === "newProducts" ? "new" : undefined),
        }));
        out[section] = [...mapped, ...out[section]];
        break;
      }
      case "promotions": {
        const mapped: Promotion[] = list.map((it) => ({
          id: tag(it.id),
          title: String(it.data.title ?? ""),
          discount: Number(it.data.discount ?? 0),
          endsAt: String(it.data.endsAt ?? new Date(Date.now() + 7 * 864e5).toISOString()),
          stock: Number(it.data.stock ?? 0),
          image: String(it.data.image ?? ""),
        }));
        out.promotions = [...mapped, ...out.promotions];
        break;
      }
      case "trainings": {
        const mapped: Training[] = list.map((it) => ({
          id: tag(it.id),
          title: String(it.data.title ?? ""),
          description: String(it.data.description ?? ""),
          duration: String(it.data.duration ?? "1 jour"),
          date: String(it.data.date ?? ""),
          participants: Number(it.data.participants ?? 0),
          certificate: Boolean(it.data.certificate ?? false),
          image: String(it.data.image ?? ""),
        }));
        out.trainings = [...mapped, ...out.trainings];
        break;
      }
      case "reels": {
        const mapped: Reel[] = list.map((it) => ({
          id: tag(it.id),
          title: String(it.data.title ?? ""),
          poster: String(it.data.poster ?? it.data.image ?? ""),
          duration: String(it.data.duration ?? "0:30"),
          views: Number(it.data.views ?? 0),
        }));
        out.reels = [...mapped, ...out.reels];
        break;
      }
      case "beforeAfter": {
        const mapped: BeforeAfter[] = list.map((it) => ({
          id: tag(it.id),
          title: String(it.data.title ?? ""),
          before: String(it.data.before ?? ""),
          after: String(it.data.after ?? ""),
          location: String(it.data.location ?? ""),
        }));
        out.beforeAfter = [...mapped, ...out.beforeAfter];
        break;
      }
      case "samples": {
        const mapped: Sample[] = list.map((it) => ({
          id: tag(it.id),
          title: String(it.data.title ?? ""),
          description: String(it.data.description ?? ""),
          image: String(it.data.image ?? ""),
        }));
        out.samples = [...mapped, ...out.samples];
        break;
      }
      case "projects": {
        const mapped: Project[] = list.map((it) => ({
          id: tag(it.id),
          title: String(it.data.title ?? ""),
          location: String(it.data.location ?? ""),
          image: String(it.data.image ?? ""),
          products: (it.data.products as string[]) ?? [],
          partners: (it.data.partners as string[]) ?? [],
        }));
        out.projects = [...mapped, ...out.projects];
        break;
      }
      case "tools": {
        const mapped: Tool[] = list.map((it) => ({
          id: tag(it.id),
          title: String(it.data.title ?? ""),
          icon: String(it.data.icon ?? "🛠️"),
          description: String(it.data.description ?? ""),
          kind: (it.data.kind as Tool["kind"]) ?? "material-est",
        }));
        out.tools = [...mapped, ...out.tools];
        break;
      }
      case "feed": {
        const mapped: FeedItem[] = list.map((it) => ({
          id: tag(it.id),
          kind: (it.data.kind as FeedItem["kind"]) ?? "post",
          title: String(it.data.title ?? ""),
          subtitle: it.data.subtitle ? String(it.data.subtitle) : undefined,
          image: String(it.data.image ?? ""),
          tag: it.data.tag ? String(it.data.tag) : undefined,
        }));
        out.feed = [...mapped, ...out.feed];
        break;
      }
    }
  }
  return out;
}

export const SECTION_LABELS: Record<ShowroomSection, string> = {
  feed: "Pour vous",
  products: "Produits",
  newProducts: "Nouveautés",
  promotions: "Promotions",
  trainings: "Formations",
  reels: "Tutoriels courts",
  beforeAfter: "Avant / Après",
  samples: "Échantillons & catalogues",
  projects: "Projets réalisés",
  tools: "Outils intelligents",
};
