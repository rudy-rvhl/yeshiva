import { HDate, Zmanim, Location, months } from "@hebcal/core";
import type { Bi } from "./i18n/config";
import type { CalendarLocation } from "./jewish";
import raw from "@/data/minyanim.json";

export type Prayer = "shacharit" | "mincha" | "arvit" | "mincha-arvit";
export type Minyan = {
  id: string;
  prayer: Prayer;
  label: Bi;
  days: number[];
  time?: string;
  relative?: "sunset" | "candles" | "havdalah";
  offset?: number;
  notes?: Bi[];
};
export type Schedule = { weekday: Minyan[]; shabbat: Minyan[]; roshChodesh: Minyan[]; holidays: Minyan[] };

export const schedule = raw as unknown as Schedule;

/** Default location (client side, before /api/shabbat answers) */
export const DEFAULT_LOCATION: CalendarLocation = {
  name: "Côte Saint-Luc, QC",
  lat: 45.46605,
  lng: -73.66973,
  tzid: "America/Toronto",
  candleMinutes: 18,
  havdalahMinutes: 50,
};

function tzOffsetMs(at: number, tz: string) {
  const p = new Intl.DateTimeFormat("en-US", {
    timeZone: tz, hourCycle: "h23", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", second: "2-digit",
  })
    .formatToParts(new Date(at))
    .reduce<Record<string, number>>((a, x) => (x.type !== "literal" && (a[x.type] = Number(x.value)), a), {});
  return Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute, p.second) - at;
}

/** Wall-clock time on a (floating) day in a time zone → absolute Date */
export function zonedTime(day: Date, hhmm: string, tz: string) {
  const [h, m] = hhmm.split(":").map(Number);
  const guess = Date.UTC(day.getFullYear(), day.getMonth(), day.getDate(), h, m);
  let t = guess - tzOffsetMs(guess, tz);
  t = guess - tzOffsetMs(t, tz);
  return new Date(t);
}

export function isRoshChodesh(day: Date) {
  const hd = new HDate(day);
  return hd.getDate() === 30 || (hd.getDate() === 1 && hd.getMonth() !== months.TISHREI);
}

export function resolveTime(m: Minyan, day: Date, loc: CalendarLocation): Date {
  if (m.time) return zonedTime(day, m.time, loc.tzid);
  const z = new Zmanim(new Location(loc.lat, loc.lng, false, loc.tzid), day, false);
  const sunset = z.sunset().getTime();
  let base = sunset;
  if (m.relative === "candles") base = sunset - loc.candleMinutes * 60000;
  if (m.relative === "havdalah") base = loc.havdalahMinutes != null ? sunset + loc.havdalahMinutes * 60000 : z.tzeit(8.5).getTime();
  // round to the minute
  const t = base + (m.offset ?? 0) * 60000;
  return new Date(Math.round(t / 60000) * 60000);
}

/** The minyanim that take place on a given (floating, local) day */
export function minyanimForDay(day: Date, s: Schedule = schedule): Minyan[] {
  const dow = day.getDay();
  let list =
    dow === 6
      ? s.shabbat.filter((m) => m.days.includes(6))
      : [...s.weekday.filter((m) => m.days.includes(dow)), ...(dow === 5 ? s.shabbat.filter((m) => m.days.includes(5)) : [])];
  if (dow !== 6 && isRoshChodesh(day)) {
    const rc = s.roshChodesh.filter((m) => m.days.includes(dow));
    const rcPrayers = new Set(rc.map((m) => m.prayer));
    list = [...rc, ...list.filter((m) => !rcPrayers.has(m.prayer))];
  }
  return list;
}

export type Upcoming = { minyan: Minyan; at: Date; dayOffset: number };

export function nextMinyan(now: Date, loc: CalendarLocation, todayFloating: Date): Upcoming | null {
  for (let i = 0; i < 8; i++) {
    const day = new Date(todayFloating);
    day.setDate(day.getDate() + i);
    const items = minyanimForDay(day)
      .map((m) => ({ minyan: m, at: resolveTime(m, day, loc), dayOffset: i }))
      .filter((x) => x.at.getTime() > now.getTime())
      .sort((a, b) => a.at.getTime() - b.at.getTime());
    if (items.length) return items[0];
  }
  return null;
}
