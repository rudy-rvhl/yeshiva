export const locales = ["fr", "en"] as const;
export type Locale = (typeof locales)[number];
export const LOCALE_COOKIE = "locale";

export const defaultLocale: Locale =
  process.env.NEXT_PUBLIC_DEFAULT_LOCALE === "en" ? "en" : "fr";

export function isLocale(v: unknown): v is Locale {
  return v === "fr" || v === "en";
}

/** Intl locale tag used for dates, numbers and currency */
export const intlTag: Record<Locale, string> = { fr: "fr-CA", en: "en-CA" };

/** Bilingual text as stored in /data */
export type Bi = { readonly fr: string; readonly en: string };
