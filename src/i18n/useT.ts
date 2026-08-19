import { useAppStore } from "@/store/useAppStore";
import { translations, type Locale, type TranslationKeys } from "./translations";

type Path<T, K extends keyof T = keyof T> = K extends string
  ? T[K] extends Record<string, unknown>
    ? `${K}.${Path<T[K]>}`
    : K
  : never;

export type TKey = Path<TranslationKeys>;

function getValue(obj: unknown, path: string): string | undefined {
  if (typeof path !== "string" || !path) return undefined;
  const v = path.split(".").reduce<unknown>((acc, key) => {
    if (acc && typeof acc === "object" && key in acc) {
      return (acc as Record<string, unknown>)[key];
    }
    return undefined;
  }, obj);
  return typeof v === "string" ? v : undefined;
}

/**
 * Translation hook. Falls back to French for missing keys
 * so partial locales (en, ar_tn) still render cleanly.
 */
export function useT() {
  const language = useAppStore((s) => s.language) as Locale;
  return (key: TKey): string => {
    if (typeof key !== "string" || !key) return "";
    const active = (translations as Record<string, unknown>)[language] ?? translations.fr;
    return getValue(active, key) ?? getValue(translations.fr, key) ?? key;
  };
}

export function useLocale(): Locale {
  return useAppStore((s) => s.language) as Locale;
}

export function useIsRTL(): boolean {
  const lang = useAppStore((s) => s.language);
  return lang === "ar" || lang === "ar_tn";
}
