/**
 * Jewish calendar helpers that work both on the server and in the browser
 * (no network): powered by @hebcal/core.
 */
import { HDate, HebrewCalendar, Location, Zmanim, flags, type Event } from "@hebcal/core";
import { holidayToFrench, hebrewMonthToFrench, parashaToFrench } from "./parasha-fr";

export type CalendarLocation = {
  name: string;
  lat: number;
  lng: number;
  tzid: string;
  geonameid?: string;
  candleMinutes: number;
  /** null = tzeit hakochavim (8.5°) */
  havdalahMinutes: number | null;
};

export type HolidayItem = { date: string; en: string; fr: string; he: string; category: string };

export type ShabbatInfo = {
  source: "hebcal" | "local";
  location: CalendarLocation;
  parasha: { en: string; fr: string; he: string; date: string } | null;
  candleLighting: string | null;
  havdalah: string | null;
  hebrewDate: { en: string; fr: string; he: string; afterSunset: boolean };
  holidays: HolidayItem[];
  generatedAt: string;
};

/** Location from environment variables (server) — defaults to Côte Saint-Luc, QC. */
export function locationFromEnv(): CalendarLocation {
  const num = (v: string | undefined, d: number) => (v && !Number.isNaN(Number(v)) ? Number(v) : d);
  const hav = process.env.HEBCAL_HAVDALAH_MINUTES;
  return {
    name: process.env.HEBCAL_CITY_NAME || "Côte Saint-Luc, QC",
    lat: num(process.env.HEBCAL_LATITUDE, 45.46605),
    lng: num(process.env.HEBCAL_LONGITUDE, -73.66973),
    tzid: process.env.HEBCAL_TZID || "America/Toronto",
    geonameid: process.env.HEBCAL_GEONAMEID || undefined,
    candleMinutes: num(process.env.HEBCAL_CANDLE_MINUTES, 18),
    havdalahMinutes: hav === "" ? null : num(hav, 50),
  };
}

function toHebcalLocation(loc: CalendarLocation) {
  return new Location(loc.lat, loc.lng, false, loc.tzid, loc.name, "CA");
}

/** Today's calendar date (Y, M, D) in a given time zone */
export function ymdInTz(date: Date, tzid: string) {
  const parts = new Intl.DateTimeFormat("en-CA", { timeZone: tzid, year: "numeric", month: "2-digit", day: "2-digit" })
    .formatToParts(date)
    .reduce<Record<string, string>>((a, p) => ((a[p.type] = p.value), a), {});
  return { y: Number(parts.year), m: Number(parts.month), d: Number(parts.day) };
}

const pad = (n: number) => String(n).padStart(2, "0");
export const isoDay = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

/** A "floating" local date (midnight, local fields) for the given zone's today */
export function localToday(tzid: string, now = new Date()) {
  const { y, m, d } = ymdInTz(now, tzid);
  return new Date(y, m - 1, d);
}

export function sunsetFor(loc: CalendarLocation, day: Date): Date {
  return new Zmanim(toHebcalLocation(loc), day, false).sunset();
}

export function hebrewDate(loc: CalendarLocation, now = new Date()) {
  const today = localToday(loc.tzid, now);
  let hd = new HDate(today);
  const afterSunset = now.getTime() > sunsetFor(loc, today).getTime();
  if (afterSunset) hd = hd.next();
  const en = hd.render("en");
  return {
    en,
    fr: `${hd.getDate()} ${hebrewMonthToFrench(hd.getMonthName())} ${hd.getFullYear()}`,
    he: hd.renderGematriya(true),
    afterSunset,
  };
}

const HOLIDAY_MASK =
  flags.CHAG | flags.MINOR_HOLIDAY | flags.MAJOR_FAST | flags.MINOR_FAST | flags.ROSH_CHODESH |
  flags.MODERN_HOLIDAY | flags.SPECIAL_SHABBAT | flags.EREV | flags.CHOL_HAMOED;

function categoryOf(e: Event): string {
  const f = e.getFlags();
  if (f & flags.ROSH_CHODESH) return "roshchodesh";
  if (f & (flags.MAJOR_FAST | flags.MINOR_FAST)) return "fast";
  if (f & flags.CHAG) return "major";
  if (f & flags.SPECIAL_SHABBAT) return "shabbat";
  if (f & flags.MODERN_HOLIDAY) return "modern";
  return "minor";
}

export function localHolidays(loc: CalendarLocation, days = 60, now = new Date()): HolidayItem[] {
  const start = localToday(loc.tzid, now);
  const end = new Date(start);
  end.setDate(end.getDate() + days);
  const seen = new Set<string>();
  return HebrewCalendar.calendar({ start, end, il: false, noModern: false })
    .filter((e) => e.getFlags() & HOLIDAY_MASK)
    .map((e) => {
      const en = e.render("en");
      return { date: isoDay(e.getDate().greg()), en, fr: holidayToFrench(en), he: e.render("he-x-NoNikud"), category: categoryOf(e) };
    })
    .filter((h) => (seen.has(h.en) ? false : (seen.add(h.en), true)))
    .slice(0, 12);
}

/** Full Shabbat info computed locally — used as a fallback when Hebcal.com is unreachable. */
export function localShabbatInfo(loc: CalendarLocation, now = new Date()): ShabbatInfo {
  const start = localToday(loc.tzid, now);
  // if Shabbat already ended today (Saturday night), look at next week
  const end = new Date(start);
  end.setDate(end.getDate() + 9);
  const events = HebrewCalendar.calendar({
    start, end, location: toHebcalLocation(loc), candlelighting: true, sedrot: true, il: false,
    candleLightingMins: loc.candleMinutes,
    ...(loc.havdalahMinutes != null ? { havdalahMins: loc.havdalahMinutes } : { havdalahDeg: 8.5 }),
  });
  const timed = (e: Event) => (e as Event & { eventTime?: Date }).eventTime;
  const havdalahs = events.filter((e) => e.getFlags() & flags.LIGHT_CANDLES_TZEIS || /^Havdalah/.test(e.getDesc()));
  const nextHavdalah = havdalahs.map(timed).find((t) => t && t.getTime() > now.getTime() - 60 * 60 * 1000) ?? null;
  const candles = events
    .filter((e) => e.getFlags() & flags.LIGHT_CANDLES)
    .map(timed)
    .filter((t): t is Date => !!t && (!nextHavdalah || t.getTime() < nextHavdalah.getTime()));
  const parsha = events.find((e) => e.getFlags() & flags.PARSHA_HASHAVUA);
  return {
    source: "local",
    location: loc,
    parasha: parsha
      ? {
          en: parsha.render("en"),
          fr: parashaToFrench(parsha.render("en")),
          he: parsha.render("he-x-NoNikud"),
          date: isoDay(parsha.getDate().greg()),
        }
      : null,
    candleLighting: candles[0]?.toISOString() ?? null,
    havdalah: nextHavdalah?.toISOString() ?? null,
    hebrewDate: hebrewDate(loc, now),
    holidays: localHolidays(loc, 60, now),
    generatedAt: now.toISOString(),
  };
}
