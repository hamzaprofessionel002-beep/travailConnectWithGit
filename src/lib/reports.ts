/**
 * Phase 4 — Reports / abuse signaling.
 */
import { addDoc, collection, serverTimestamp } from "firebase/firestore";
import { getDb, isFirebaseConfigured } from "@/integrations/firebase/client";

export type ReportTargetType = "worker" | "company" | "post" | "user" | "review";

export type ReportReason =
  | "spam"
  | "fraud"
  | "inappropriate"
  | "fake_profile"
  | "harassment"
  | "other";

export const REPORT_REASONS: { value: ReportReason; label: string }[] = [
  { value: "spam", label: "Spam ou publicité non sollicitée" },
  { value: "fraud", label: "Arnaque ou comportement frauduleux" },
  { value: "inappropriate", label: "Contenu inapproprié" },
  { value: "fake_profile", label: "Faux profil / usurpation" },
  { value: "harassment", label: "Harcèlement" },
  { value: "other", label: "Autre raison" },
];

export async function submitReport(input: {
  reporterId: string | null;
  targetType: ReportTargetType;
  targetId: string;
  reason: ReportReason;
  details?: string;
}): Promise<{ ok: boolean }> {
  if (!isFirebaseConfigured) return { ok: false };
  await addDoc(collection(getDb(), "reports"), {
    reporterId: input.reporterId,
    targetType: input.targetType,
    targetId: input.targetId,
    reason: input.reason,
    details: input.details ?? "",
    status: "pending",
    createdAt: serverTimestamp(),
  });
  return { ok: true };
}
