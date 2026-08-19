/**
 * Coach Marks — stockage local & règles anti-fatigue.
 * - 1 aide max par session.
 * - "Ne plus afficher" persistant.
 * - Désactivation globale possible.
 */
const KEY_SEEN = "tc.coach.seen.v1";        // ids déjà vus / "compris" / "ne plus afficher"
const KEY_DISABLED = "tc.coach.disabled.v1"; // global off
const SESSION_KEY = "tc.coach.session.v1";   // ids montrés dans la session courante

function readSet(key: string): Set<string> {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return new Set();
    return new Set(JSON.parse(raw) as string[]);
  } catch { return new Set(); }
}
function writeSet(key: string, s: Set<string>) {
  try { localStorage.setItem(key, JSON.stringify(Array.from(s))); } catch { /* ignore */ }
}

export function isCoachDisabled(): boolean {
  try { return localStorage.getItem(KEY_DISABLED) === "1"; } catch { return false; }
}
export function setCoachDisabled(v: boolean) {
  try { localStorage.setItem(KEY_DISABLED, v ? "1" : "0"); } catch { /* ignore */ }
}
export function isSeen(id: string): boolean {
  return readSet(KEY_SEEN).has(id);
}
export function markSeen(id: string) {
  const s = readSet(KEY_SEEN); s.add(id); writeSet(KEY_SEEN, s);
}
export function resetCoach() {
  try {
    localStorage.removeItem(KEY_SEEN);
    sessionStorage.removeItem(SESSION_KEY);
  } catch { /* ignore */ }
}

function sessionSet(): Set<string> {
  try {
    const raw = sessionStorage.getItem(SESSION_KEY);
    return raw ? new Set(JSON.parse(raw) as string[]) : new Set();
  } catch { return new Set(); }
}
function saveSession(s: Set<string>) {
  try { sessionStorage.setItem(SESSION_KEY, JSON.stringify(Array.from(s))); } catch { /* ignore */ }
}
export function sessionAlreadyShown(): boolean {
  return sessionSet().size > 0;
}
export function markSessionShown(id: string) {
  const s = sessionSet(); s.add(id); saveSession(s);
}
