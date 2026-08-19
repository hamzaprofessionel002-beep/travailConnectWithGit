import { createFileRoute } from "@tanstack/react-router";
import { useFirestoreCollection } from "@/components/admin/useFirestoreCollection";
import { addDoc, collection, getDocs, serverTimestamp, where, query as fsQuery } from "firebase/firestore";
import { getDb } from "@/integrations/firebase/client";
import { useAuth } from "@/integrations/firebase/auth-context";
import { logAdminAction } from "@/lib/admin";
import { toast } from "sonner";
import { useState } from "react";
import { Send } from "lucide-react";

export const Route = createFileRoute("/admin/notifications")({ component: Page });
interface PRow { id: string; role?: string; displayName?: string; email?: string }

function Page() {
  const { rows: profiles } = useFirestoreCollection<PRow>("profiles");
  const { user } = useAuth();
  const [target, setTarget] = useState<"all"|"client"|"worker"|"company"|"user">("all");
  const [userId, setUserId] = useState("");
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [type, setType] = useState<"info"|"warning"|"maintenance">("info");
  const [sending, setSending] = useState(false);

  async function send() {
    if (!title.trim() || !body.trim()) return toast.error("Titre et message requis");
    setSending(true);
    try {
      let ids: string[] = [];
      if (target === "all") ids = profiles.map((p) => p.id);
      else if (target === "user") ids = userId ? [userId] : [];
      else { const snap = await getDocs(fsQuery(collection(getDb(),"profiles"), where("role","==",target))); ids = snap.docs.map((d) => d.id); }
      if (!ids.length) { toast.error("Aucun destinataire"); return; }
      await Promise.all(ids.map((uid) => addDoc(collection(getDb(),"notifications"), { userId: uid, type, title: title.trim(), body: body.trim(), read: false, createdAt: serverTimestamp(), source: "admin" })));
      if (user) await logAdminAction({ uid: user.uid, email: user.email }, "notification.broadcast", undefined, { count: ids.length, target });
      toast.success(`${ids.length} notification(s) envoyée(s)`);
      setTitle(""); setBody("");
    } catch (e) { toast.error((e as Error).message); }
    finally { setSending(false); }
  }

  return (
    <div className="space-y-4 max-w-3xl">
      <div><h1 className="text-2xl font-bold">Notifications</h1><p className="text-sm text-muted-foreground">Diffusion ciblée</p></div>
      <div className="rounded-2xl border border-border bg-card p-5 space-y-3">
        <div className="grid grid-cols-2 gap-2">
          <select value={target} onChange={(e) => setTarget(e.target.value as typeof target)} className="h-10 px-3 rounded-lg border border-input bg-background text-sm">
            <option value="all">Tous les utilisateurs</option><option value="client">Clients</option><option value="worker">Artisans</option><option value="company">Entreprises</option><option value="user">Un utilisateur</option>
          </select>
          <select value={type} onChange={(e) => setType(e.target.value as typeof type)} className="h-10 px-3 rounded-lg border border-input bg-background text-sm">
            <option value="info">Info</option><option value="warning">Avertissement</option><option value="maintenance">Maintenance</option>
          </select>
        </div>
        {target === "user" && (
          <select value={userId} onChange={(e) => setUserId(e.target.value)} className="w-full h-10 px-3 rounded-lg border border-input bg-background text-sm">
            <option value="">— Choisir —</option>
            {profiles.map((p) => <option key={p.id} value={p.id}>{p.displayName ?? p.email ?? p.id}</option>)}
          </select>
        )}
        <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Titre" className="w-full h-10 px-3 rounded-lg border border-input bg-background text-sm" />
        <textarea value={body} onChange={(e) => setBody(e.target.value)} placeholder="Message" rows={4} className="w-full p-3 rounded-lg border border-input bg-background text-sm" />
        <button onClick={send} disabled={sending} className="inline-flex items-center gap-2 h-10 px-4 rounded-lg bg-primary text-primary-foreground text-sm font-semibold disabled:opacity-50"><Send className="h-4 w-4" />{sending ? "Envoi…" : "Envoyer"}</button>
      </div>
    </div>
  );
}
