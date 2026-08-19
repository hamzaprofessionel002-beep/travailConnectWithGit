/**
 * Programme ambassadeur artisans (Phase 2 Showroom — ajouter aujourdhui).
 * Chaque pro a un code de parrainage unique. Quand un client/artisan s'inscrit
 * via ce code, l'ambassadeur gagne des points fidélité.
 * Collection Firestore: `ambassadors` { uid, code, referralsCount, pointsEarned }
 */
import { doc, getDoc, getDocs, query, setDoc, updateDoc, increment, where, collection } from "firebase/firestore";
import { getDb, isFirebaseConfigured } from "@/integrations/firebase/client";
import { awardPoints } from "@/lib/loyalty";

export function generateReferralCode(uid: string): string {
  return ("TC" + uid.slice(0, 6).toUpperCase());
}

export async function ensureAmbassador(uid: string): Promise<string> {
  if (!isFirebaseConfigured) return generateReferralCode(uid);
  const ref = doc(getDb(), "ambassadors", uid);
  const snap = await getDoc(ref);
  if (snap.exists()) return (snap.data().code as string) ?? generateReferralCode(uid);
  const code = generateReferralCode(uid);
  await setDoc(ref, { uid, code, referralsCount: 0, pointsEarned: 0, createdAt: Date.now() });
  return code;
}

export async function applyReferral(newUserUid: string, code: string): Promise<{ ok: boolean; sponsorUid?: string }> {
  if (!isFirebaseConfigured) return { ok: false };
  try {
    const snap = await getDocs(query(collection(getDb(), "ambassadors"), where("code", "==", code.toUpperCase())));
    if (snap.empty) return { ok: false };
    const sponsor = snap.docs[0];
    if (sponsor.data().uid === newUserUid) return { ok: false };
    await updateDoc(sponsor.ref, { referralsCount: increment(1), pointsEarned: increment(50) });
    await awardPoints(sponsor.data().uid, "REFERRAL_SIGNUP");
    await setDoc(doc(getDb(), "profiles", newUserUid), { sponsoredBy: sponsor.data().uid }, { merge: true });
    return { ok: true, sponsorUid: sponsor.data().uid };
  } catch { return { ok: false }; }
}