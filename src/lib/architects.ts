/**
 * Espace Architectes (Phase 3 Showroom — ajouter aujourdhui).
 * Annuaire spécialisé d'architectes + projets publiés.
 * Collections:
 *  - architects: { uid, name, city, specialty, bio, portfolio[], verified }
 *  - architect_projects: { architectId, title, description, photos[], year, location }
 */
import {
  addDoc, collection, deleteDoc, doc, getDocs, orderBy, query, serverTimestamp, updateDoc, where,
} from "firebase/firestore";
import { getDb, isFirebaseConfigured } from "@/integrations/firebase/client";

export interface ArchitectProfile {
  id: string; uid: string; name: string; city?: string; specialty?: string;
  bio?: string; portfolio?: string[]; verified?: boolean;
}
export interface ArchitectProject {
  id: string; architectId: string; title: string; description?: string;
  photos?: string[]; year?: number; location?: string;
}

export async function listArchitects(city?: string): Promise<ArchitectProfile[]> {
  if (!isFirebaseConfigured) return [];
  try {
    const snap = await getDocs(collection(getDb(), "architects"));
    return snap.docs
      .map((d) => ({ id: d.id, ...(d.data() as Omit<ArchitectProfile, "id">) }))
      .filter((a) => !city || a.city === city);
  } catch { return []; }
}
export async function upsertArchitect(uid: string, data: Partial<ArchitectProfile>): Promise<void> {
  const { setDoc } = await import("firebase/firestore");
  await setDoc(doc(getDb(), "architects", uid), { uid, ...data, updatedAt: serverTimestamp() }, { merge: true });
}
export async function verifyArchitect(uid: string): Promise<void> {
  await updateDoc(doc(getDb(), "architects", uid), { verified: true });
}
export async function removeArchitect(uid: string): Promise<void> {
  await deleteDoc(doc(getDb(), "architects", uid));
}
export async function listProjectsForArchitect(architectId: string): Promise<ArchitectProject[]> {
  if (!isFirebaseConfigured) return [];
  try {
    const snap = await getDocs(query(collection(getDb(), "architect_projects"), where("architectId", "==", architectId)));
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<ArchitectProject, "id">) }));
  } catch { return []; }
}
export async function createArchitectProject(p: Omit<ArchitectProject, "id">): Promise<string> {
  const ref = await addDoc(collection(getDb(), "architect_projects"), { ...p, createdAt: serverTimestamp() });
  return ref.id;
}