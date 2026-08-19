/**
 * DaggechWakeListener — écoute continue du mot-clé « Daggech ».
 *
 * Activée uniquement quand `daggechAlwaysOn` est vrai dans le store.
 * - Tourne en arrière-plan tant que l'onglet/l'app reste ouvert.
 * - Auto-redémarre après chaque résultat (limite des navigateurs).
 * - L'état n'est pas persisté → un force-close désactive l'écoute (privacy).
 * - Si la permission micro est refusée, le toggle est remis à off.
 */
import { useEffect, useRef } from "react";
import { useNavigate } from "@tanstack/react-router";
import { toast } from "sonner";
import { useAppStore } from "@/store/useAppStore";
import { hasWakeWord, parseDaggech, stripWakeWord } from "@/lib/daggech-intents";

type SR = any;

function createRecognition(): SR | null {
  if (typeof window === "undefined") return null;
  const Ctor =
    (window as any).webkitSpeechRecognition || (window as any).SpeechRecognition;
  if (!Ctor) return null;
  const rec: SR = new Ctor();
  rec.continuous = true;
  rec.interimResults = true;
  rec.maxAlternatives = 2;
  rec.lang = "ar-TN";
  return rec;
}

export function DaggechWakeListener() {
  const navigate = useNavigate();
  const enabled = useAppStore((s) => s.daggechAlwaysOn);
  const setEnabled = useAppStore((s) => s.setDaggechAlwaysOn);
  const setSearchQuery = useAppStore((s) => s.setSearchQuery);
  const aliveRef = useRef(false);
  const recRef = useRef<SR | null>(null);

  useEffect(() => {
    if (!enabled) {
      aliveRef.current = false;
      try { recRef.current?.stop(); } catch { /* ignore */ }
      recRef.current = null;
      return;
    }

    const rec = createRecognition();
    if (!rec) {
      toast.error("Reconnaissance vocale non supportée sur ce navigateur");
      setEnabled(false);
      return;
    }
    recRef.current = rec;
    aliveRef.current = true;
    let buffer = "";

    const runIntent = (text: string) => {
      const action = parseDaggech(text);
      const clean = stripWakeWord(text).trim();
      switch (action.kind) {
        case "category":
          toast.success(`Daggech : ${action.label}`);
          navigate({ to: "/browse", search: { category: action.category } as never });
          return;
        case "navigate":
          toast.success(`Daggech : ${action.label}`);
          navigate({ to: action.to as never });
          return;
        case "createRequest":
          toast.success("Daggech : nouvelle demande");
          return;
        default:
          if (clean) {
            setSearchQuery(clean);
            navigate({ to: "/" });
            toast.message("Daggech", { description: clean });
          }
      }
    };

    rec.onresult = (e: any) => {
      for (let i = e.resultIndex; i < e.results.length; i++) {
        const r = e.results[i];
        if (!r.isFinal) continue;
        buffer = (buffer + " " + r[0].transcript).trim();
        if (hasWakeWord(buffer)) {
          runIntent(buffer);
          buffer = "";
        }
        if (buffer.length > 200) buffer = buffer.slice(-120);
      }
    };

    rec.onerror = (e: any) => {
      const err = e?.error || "";
      if (err === "not-allowed" || err === "service-not-allowed") {
        toast.error("Autorise le micro pour activer l'écoute Daggech");
        aliveRef.current = false;
        setEnabled(false);
      }
    };

    rec.onend = () => {
      if (!aliveRef.current) return;
      try { rec.start(); } catch { /* ignore */ }
    };

    try {
      rec.start();
      toast.success("Daggech à l'écoute — dis « daggech » suivi de ta demande");
    } catch {
      aliveRef.current = false;
      setEnabled(false);
    }

    return () => {
      aliveRef.current = false;
      try { rec.stop(); } catch { /* ignore */ }
    };
  }, [enabled, navigate, setEnabled, setSearchQuery]);

  return null;
}
