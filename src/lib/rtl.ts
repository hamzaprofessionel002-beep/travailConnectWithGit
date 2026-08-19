/**
 * Phase 6 — Bascule LTR/RTL (français / arabe / tamazight).
 * Met à jour `dir` et `lang` sur <html>.
 */
export type SupportedLang = "fr" | "ar" | "ar_tn" | "en" | "tzm";

export const RTL_LANGS: SupportedLang[] = ["ar", "ar_tn"];

export function applyDirection(lang: SupportedLang) {
  if (typeof document === "undefined") return;
  document.documentElement.lang = lang === "ar_tn" ? "ar-TN" : lang;
  document.documentElement.dir = RTL_LANGS.includes(lang) ? "rtl" : "ltr";
}