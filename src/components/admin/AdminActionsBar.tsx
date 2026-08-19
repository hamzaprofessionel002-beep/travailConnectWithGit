/**
 * AdminActionsBar — barre flottante affichée en haut des pages publiques
 * (profil artisan, profil entreprise, profil utilisateur) UNIQUEMENT pour
 * les administrateurs connectés. Permet de gérer rapidement la cible
 * (suspendre, vérifier, supprimer, éditer, ouvrir la fiche admin).
 */
import { Link } from "@tanstack/react-router";
import { Edit3, Trash2, ShieldCheck, Ban, BadgeCheck, ExternalLink } from "lucide-react";
import { toast } from "sonner";
import { deleteDoc, doc, updateDoc } from "firebase/firestore";
import { getDb } from "@/integrations/firebase/client";
import { useAuth } from "@/integrations/firebase/auth-context";
import { isAdmin, logAdminAction } from "@/lib/admin";
import { Confirm } from "@/components/admin/Confirm";

interface Props {
  /** Type de l'entité ciblée. */
  kind: "worker" | "company" | "user";
  /** ID Firestore de l'entité (workers/{id}, companies/{id} ou profiles/{id}). */
  id: string;
  /** Nom affiché pour confirmations. */
  label?: string;
}

export function AdminActionsBar({ kind, id, label }: Props) {
  const { user, profile } = useAuth();
  if (!isAdmin(user, profile)) return null;

  const collectionName = kind === "user" ? "profiles" : kind === "worker" ? "workers" : "companies";

  async function setStatus(status: "active" | "suspended" | "banned") {
    try {
      await updateDoc(doc(getDb(), collectionName, id), { status });
      if (user) await logAdminAction({ uid: user.uid, email: user.email }, `${kind}.${status}`, { type: kind, id, label });
      toast.success(`Statut → ${status}`);
    } catch (e) { toast.error((e as Error).message); }
  }
  async function verify() {
    try {
      await updateDoc(doc(getDb(), collectionName, id), { verified: true });
      if (user) await logAdminAction({ uid: user.uid, email: user.email }, `${kind}.verify`, { type: kind, id, label });
      toast.success("Vérifié ✓");
    } catch (e) { toast.error((e as Error).message); }
  }
  async function remove() {
    try {
      await deleteDoc(doc(getDb(), collectionName, id));
      if (user) await logAdminAction({ uid: user.uid, email: user.email }, `${kind}.delete`, { type: kind, id, label });
      toast.success("Supprimé");
    } catch (e) { toast.error((e as Error).message); }
  }

  const adminListPath =
    kind === "worker" ? "/admin/workers" : kind === "company" ? "/admin/companies" : "/admin/users";

  return (
    <div className="sticky top-14 z-30 mx-3 my-2 rounded-xl border-2 border-primary/40 bg-primary/5 backdrop-blur p-2 flex items-center gap-1.5 flex-wrap">
      <span className="text-[10px] font-bold uppercase tracking-wide text-primary mr-1">Admin</span>
      <button onClick={verify} className="flex items-center gap-1 text-[11px] px-2 py-1 rounded-md bg-emerald-500/15 text-emerald-700 font-semibold">
        <BadgeCheck className="h-3 w-3" /> Vérifier
      </button>
      <Confirm message={`Suspendre ${label ?? id} ?`} danger={false} onConfirm={() => setStatus("suspended")}>
        <button className="flex items-center gap-1 text-[11px] px-2 py-1 rounded-md bg-amber-500/15 text-amber-700 font-semibold">
          <Ban className="h-3 w-3" /> Suspendre
        </button>
      </Confirm>
      <Confirm message={`Bannir ${label ?? id} ?`} onConfirm={() => setStatus("banned")}>
        <button className="flex items-center gap-1 text-[11px] px-2 py-1 rounded-md bg-red-500/15 text-red-700 font-semibold">
          <ShieldCheck className="h-3 w-3" /> Bannir
        </button>
      </Confirm>
      <Confirm message={`Supprimer définitivement ${label ?? id} ?`} onConfirm={remove}>
        <button className="flex items-center gap-1 text-[11px] px-2 py-1 rounded-md bg-destructive/15 text-destructive font-semibold">
          <Trash2 className="h-3 w-3" /> Supprimer
        </button>
      </Confirm>
      <Link to={adminListPath} className="ml-auto flex items-center gap-1 text-[11px] px-2 py-1 rounded-md bg-card border border-border font-semibold">
        <ExternalLink className="h-3 w-3" /> Console
      </Link>
    </div>
  );
}