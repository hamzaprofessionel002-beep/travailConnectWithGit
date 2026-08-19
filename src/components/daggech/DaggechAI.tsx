/**
 * Daggech AI — Assistant vocal intelligent (FR / AR / TN).
 * Le bouton micro ouvre + démarre l'écoute en un seul tap (gesture chain préservée).
 * Si la permission micro est refusée → message clair pour l'autoriser.
 * Fallback : saisie texte toujours disponible.
 */
import { useCallback, useEffect, useRef, useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { Mic, X, Sparkles, Loader2, MicOff, AlertCircle } from "lucide-react";
import { parseDaggech, hasWakeWord, type DaggechAction } from "@/lib/daggech-intents";
import { toast } from "sonner";

type SR = any;

function createRecognition(): SR | null {
  if (typeof window === "undefined") return null;
  const Ctor = (window as any).webkitSpeechRecognition || (window as any).SpeechRecognition;
  if (!Ctor) return null;
  const rec: SR = new Ctor();
  rec.continuous = false;
  rec.interimResults = true;
  rec.maxAlternatives = 3;
  rec.lang = "ar-TN";
  return rec;
}

export function DaggechAI() {
  const [open, setOpen] = useState(false);
  const [listening, setListening] = useState(false);
  const [transcript, setTranscript] = useState("");
  const [result, setResult] = useState<DaggechAction | null>(null);
  const [permError, setPermError] = useState<string | null>(null);
  const [supported, setSupported] = useState(true);
  const recRef = useRef<SR | null>(null);
  const navigate = useNavigate();

  useEffect(() => {
    if (typeof window === "undefined") return;
    const Ctor = (window as any).webkitSpeechRecognition || (window as any).SpeechRecognition;
    setSupported(!!Ctor);
  }, []);

  const stop = useCallback(() => {
    try {
      recRef.current?.stop();
    } catch {
      /* ignore */
    }
    setListening(false);
  }, []);

  const execute = useCallback(
    (action: DaggechAction) => {
      switch (action.kind) {
        case "category":
          toast.success(`Daggech : ${action.label}`);
          navigate({ to: "/browse", search: { category: action.category } as never });
          setOpen(false);
          break;
        case "navigate":
          toast.success(`Daggech : ${action.label}`);
          navigate({ to: action.to as never });
          setOpen(false);
          break;
        case "createRequest":
          toast.success("Daggech : nouvelle demande");
          navigate({ to: "/" });
          setOpen(false);
          break;
        case "suggest":
          setResult(action);
          break;
        default:
          setResult(action);
      }
    },
    [navigate],
  );

  // IMPORTANT: must be invoked synchronously inside a user gesture to preserve mic permission chain
  const startListening = useCallback(() => {
    setPermError(null);
    setTranscript("");
    setResult(null);

    const rec = createRecognition();
    if (!rec) {
      setSupported(false);
      toast.error("La reconnaissance vocale n'est pas supportée sur ce navigateur");
      return;
    }
    recRef.current = rec;

    rec.onstart = () => setListening(true);
    rec.onresult = (e: any) => {
      let txt = "";
      for (let i = 0; i < e.results.length; i++) {
        txt += e.results[i][0].transcript + " ";
      }
      setTranscript(txt.trim());
      if (e.results[e.results.length - 1].isFinal) {
        const action = parseDaggech(txt);
        setResult(action);
        execute(action);
      }
    };
    rec.onerror = (e: any) => {
      setListening(false);
      const err = e?.error || "";
      if (err === "not-allowed" || err === "service-not-allowed") {
        setPermError(
          "L'accès au micro est bloqué. Autorise-le dans les paramètres du navigateur (icône cadenas → Microphone → Autoriser), puis réessaie.",
        );
      } else if (err === "no-speech") {
        setPermError("Je n'ai rien entendu. Réessaie en parlant plus fort.");
      } else if (err === "audio-capture") {
        setPermError("Aucun micro détecté sur cet appareil.");
      } else if (err && err !== "aborted") {
        setPermError(`Erreur micro : ${err}`);
      }
    };
    rec.onend = () => setListening(false);

    try {
      rec.start();
    } catch (err: any) {
      setListening(false);
      setPermError("Impossible de démarrer le micro. Vérifie l'autorisation puis réessaie.");
    }
  }, [execute]);

  // Single-tap : ouvre le modal ET démarre l'écoute en gardant la gesture chain.
  const openAndListen = useCallback(() => {
    setOpen(true);
    startListening();
  }, [startListening]);

  useEffect(() => {
    if (!open) stop();
  }, [open, stop]);

  const [manual, setManual] = useState("");

  return (
    <>
      <button
        onClick={openAndListen}
        aria-label="Daggech AI — Assistant vocal"
        className="fixed end-4 bottom-20 z-40 w-12 h-12 rounded-full bg-gradient-brand text-primary-foreground shadow-lg flex items-center justify-center active:scale-90 transition"
      >
        <Mic size={20} />
      </button>

      {open && (
        <div className="fixed inset-0 z-[80] flex items-end sm:items-center justify-center">
          <div className="absolute inset-0 bg-foreground/40 backdrop-blur-sm" onClick={() => setOpen(false)} />
          <div className="relative w-full max-w-md mx-auto bg-card rounded-t-3xl sm:rounded-3xl p-5 animate-scale-in">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <div className="w-9 h-9 rounded-xl bg-gradient-brand flex items-center justify-center">
                  <Sparkles size={16} className="text-primary-foreground" />
                </div>
                <div>
                  <p className="text-sm font-bold leading-tight">Daggech AI</p>
                  <p className="text-[11px] text-muted-foreground leading-tight">
                    Parle en tunisien, français ou arabe
                  </p>
                </div>
              </div>
              <button
                onClick={() => setOpen(false)}
                className="p-1.5 rounded-lg hover:bg-secondary"
                aria-label="Fermer"
              >
                <X size={18} />
              </button>
            </div>

            <div className="flex flex-col items-center py-5">
              <button
                onClick={listening ? stop : startListening}
                className={`w-20 h-20 rounded-full flex items-center justify-center text-primary-foreground shadow-xl transition ${
                  listening ? "bg-destructive animate-pulse" : "bg-primary"
                }`}
                aria-label={listening ? "Arrêter" : "Parler"}
              >
                {listening ? (
                  <Loader2 className="animate-spin" size={28} />
                ) : permError ? (
                  <MicOff size={28} />
                ) : (
                  <Mic size={28} />
                )}
              </button>
              <p className="mt-3 text-xs text-muted-foreground">
                {listening ? "À l'écoute…" : permError ? "Micro indisponible" : "Appuie et parle"}
              </p>
            </div>

            {!supported && (
              <div className="rounded-xl bg-destructive/10 text-destructive p-3 text-xs flex gap-2">
                <AlertCircle size={16} className="shrink-0 mt-0.5" />
                <span>
                  Ton navigateur ne supporte pas la reconnaissance vocale. Utilise Chrome ou Edge,
                  ou tape ta demande ci-dessous.
                </span>
              </div>
            )}

            {permError && (
              <div className="rounded-xl bg-amber-500/10 text-amber-700 dark:text-amber-300 p-3 text-xs flex gap-2">
                <AlertCircle size={16} className="shrink-0 mt-0.5" />
                <span>{permError}</span>
              </div>
            )}

            {transcript && (
              <div className="mt-3 rounded-xl bg-secondary p-3 text-sm text-foreground">
                "{transcript}"
              </div>
            )}

            {result?.kind === "suggest" && (
              <div className="mt-3">
                <p className="text-xs text-muted-foreground mb-2">Hmm, tu veux dire :</p>
                <div className="grid grid-cols-2 gap-2">
                  {result.options.map((o) => (
                    <button
                      key={o.category}
                      onClick={() => execute({ kind: "category", category: o.category, label: o.label })}
                      className="px-3 py-2 rounded-xl bg-primary/10 text-primary text-sm font-semibold"
                    >
                      {o.label}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {result?.kind === "unknown" && (
              <p className="mt-3 text-xs text-destructive">
                Je n'ai pas compris. Essaie : "nheb plombier" ou "فما كهربا".
              </p>
            )}

            {/* Fallback : commande écrite, toujours disponible */}
            <form
              className="mt-4 flex gap-2"
              onSubmit={(e) => {
                e.preventDefault();
                if (!manual.trim()) return;
                const action = parseDaggech(manual);
                setTranscript(manual);
                setResult(action);
                execute(action);
                setManual("");
              }}
            >
              <input
                value={manual}
                onChange={(e) => setManual(e.target.value)}
                placeholder="Ou tape ta demande ici…"
                className="flex-1 h-10 px-3 rounded-xl bg-secondary text-sm focus:outline-none"
              />
              <button
                type="submit"
                className="px-4 h-10 rounded-xl bg-primary text-primary-foreground text-sm font-semibold"
              >
                OK
              </button>
            </form>
          </div>
        </div>
      )}
    </>
  );
}

export { hasWakeWord };
