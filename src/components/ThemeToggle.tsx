/**
 * ThemeToggle — bascule light/dark, persistée dans localStorage,
 * appliquée via classe `dark` sur <html>.
 */
import { useEffect, useState } from "react";
import { Moon, Sun } from "lucide-react";

const KEY = "tc:theme";

export function applyStoredTheme() {
  if (typeof document === "undefined") return;
  const stored = localStorage.getItem(KEY);
  const prefersDark = window.matchMedia?.("(prefers-color-scheme: dark)").matches;
  const dark = stored ? stored === "dark" : prefersDark;
  document.documentElement.classList.toggle("dark", dark);
}

export function ThemeToggle({ className = "" }: { className?: string }) {
  const [dark, setDark] = useState(false);

  useEffect(() => {
    setDark(document.documentElement.classList.contains("dark"));
  }, []);

  function toggle() {
    const next = !dark;
    setDark(next);
    document.documentElement.classList.toggle("dark", next);
    localStorage.setItem(KEY, next ? "dark" : "light");
  }

  return (
    <button
      onClick={toggle}
      aria-label={dark ? "Mode clair" : "Mode sombre"}
      className={`inline-flex items-center justify-center h-9 w-9 rounded-full bg-card border border-border hover:bg-muted transition ${className}`}
    >
      {dark ? <Sun size={16} /> : <Moon size={16} />}
    </button>
  );
}
