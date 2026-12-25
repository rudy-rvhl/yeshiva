/** Types + label translations for the live minyan schedule (shared by server and browser). */
import type { Bi, Locale } from "./i18n/config";

export type LivePrayer = "shacharit" | "mincha" | "arvit" | "mincha-arvit" | "other";
export type LiveMinyan = {
  /** label as written on the source (English) */
  label: string;
  labelFr?: string;
  prayer: LivePrayer;
  /** "HH:MM" local time */
  time: string;
  /** absolute ISO time */
  at: string;
  note: string;
  noteFr?: string;
};
export type LiveDay = { date: string; items: LiveMinyan[] };
export type LiveSchedule = {
  source: "zmanim.now" | "fallback";
  url: string;
  tzid: string;
  days: LiveDay[];
  fetchedAt: string;
};

const prayerLabels: Record<Exclude<LivePrayer, "other">, Bi> = {
  shacharit: { fr: "Cha'harit", en: "Shacharit" },
  mincha: { fr: "Min'ha", en: "Mincha" },
  arvit: { fr: "Arvit", en: "Arvit" },
  "mincha-arvit": { fr: "Min'ha & Arvit", en: "Mincha & Arvit" },
};

/** Known notes on zmanim.now, translated. Unknown notes are shown as written. */
const notes: Record<string, Bi> = {
  korbanot: { fr: "Korbanot", en: "Korbanot" },
  "not during bein hazmanim": { fr: "Sauf pendant bein hazmanim", en: "Not during bein hazmanim" },
  "bein hazmanim only": { fr: "Seulement pendant bein hazmanim", en: "Bein hazmanim only" },
  "followed by shiur": { fr: "Suivi d'un chiour", en: "Followed by a shiur" },
  "tallit & tefillin": { fr: "Talit & Téfilines", en: "Tallit & Tefillin" },
};

export function minyanLabel(m: LiveMinyan, locale: Locale) {
  if (m.labelFr) return locale === "fr" ? m.labelFr : m.label;
  return m.prayer === "other" ? m.label : prayerLabels[m.prayer][locale];
}

export function minyanNote(m: LiveMinyan, locale: Locale) {
  if (!m.note) return "";
  if (m.noteFr && locale === "fr") return m.noteFr;
  return notes[m.note.toLowerCase()]?.[locale] ?? m.note;
}
