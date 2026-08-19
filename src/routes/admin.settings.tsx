import { createFileRoute } from "@tanstack/react-router";
import { useFirestoreCollection } from "@/components/admin/useFirestoreCollection";
import { addDoc, collection, deleteDoc, doc, serverTimestamp } from "firebase/firestore";
import { getDb } from "@/integrations/firebase/client";
import { toast } from "sonner";
import { useState } from "react";
import { Plus, X } from "lucide-react";

export const Route = createFileRoute("/admin/settings")({ component: Page });
interface Row { id: string; name?: string; emoji?: string; question?: string; answer?: string }

function ListEditor({ title, path, schema = "name" as "name"|"faq" }: { title: string; path: string; schema?: "name"|"faq" }) {
  const { rows, loading } = useFirestoreCollection<Row>(path);
  const [a, setA] = useState(""); const [b, setB] = useState("");
  async function add() {
    if (schema === "name") { if (!a.trim()) return; await addDoc(collection(getDb(), path), { name: a.trim(), emoji: b.trim() || null, createdAt: serverTimestamp() }); }
    else { if (!a.trim() || !b.trim()) return; await addDoc(collection(getDb(), path), { question: a.trim(), answer: b.trim(), createdAt: serverTimestamp() }); }
    setA(""); setB(""); toast.success("Ajouté");
  }
  async function remove(id: string) { await deleteDoc(doc(getDb(), path, id)); }
  return (
    <div className="rounded-2xl border border-border bg-card p-4 space-y-3">
      <h3 className="text-sm font-bold">{title}</h3>
      <div className="flex flex-wrap gap-2">
        {loading ? <span className="text-xs text-muted-foreground">Chargement…</span>
        : rows.length === 0 ? <span className="text-xs text-muted-foreground">Vide</span>
        : rows.map((r) => (
          <span key={r.id} className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-muted text-xs">
            {r.emoji} {r.name ?? r.question}
            <button onClick={() => remove(r.id)} className="text-destructive"><X className="h-3 w-3" /></button>
          </span>
        ))}
      </div>
      <div className="flex gap-2">
        <input value={a} onChange={(e) => setA(e.target.value)} placeholder={schema === "name" ? "Nom" : "Question"} className="flex-1 h-9 px-3 rounded-lg border border-input bg-background text-sm" />
        <input value={b} onChange={(e) => setB(e.target.value)} placeholder={schema === "name" ? "Emoji" : "Réponse"} className="flex-1 h-9 px-3 rounded-lg border border-input bg-background text-sm" />
        <button onClick={add} className="h-9 px-3 rounded-lg bg-primary text-primary-foreground text-sm inline-flex items-center gap-1"><Plus className="h-3.5 w-3.5" />Ajouter</button>
      </div>
    </div>
  );
}

function Page() {
  return (
    <div className="space-y-4">
      <div><h1 className="text-2xl font-bold">Paramètres</h1><p className="text-sm text-muted-foreground">Catégories, villes, FAQ</p></div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <ListEditor title="Catégories métiers" path="settings_categories" />
        <ListEditor title="Villes disponibles" path="settings_cities" />
        <div className="lg:col-span-2"><ListEditor title="FAQ" path="settings_faq" schema="faq" /></div>
      </div>
    </div>
  );
}
