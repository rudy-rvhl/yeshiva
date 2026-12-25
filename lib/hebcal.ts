import "server-only";
import { hebrewDate, localShabbatInfo, localToday, isoDay, locationFromEnv, type HolidayItem, type ShabbatInfo } from "./jewish";
import { holidayToFrench, parashaToFrench } from "./parasha-fr";

type HebcalItem = { title: string; date: string; category: string; subcat?: string; hebrew?: string };

const HEBCAL = "https://www.hebcal.com";
/** After a failure, use the local calculation for 10 minutes before trying Hebcal again */
let lastFailure = 0;

async function getJson(url: string): Promise<{ items?: HebcalItem[] }> {
  const res = await fetch(url, { next: { revalidate: 3600 }, signal: AbortSignal.timeout(6000) });
  if (!res.ok) throw new Error(`Hebcal ${res.status}`);
  return res.json();
}

/**
 * Weekly Shabbat information from the Hebcal REST API
 * (https://www.hebcal.com/home/197/shabbat-times-rest-api).
 * Falls back to an identical local calculation if Hebcal is unreachable.
 */
let memo: { at: number; data: ShabbatInfo } | null = null;

export async function getShabbatInfo(): Promise<ShabbatInfo> {
  // in-memory cache (per server instance) — the Hebrew date part is recomputed on every call
  if (memo && Date.now() - memo.at < 30 * 60 * 1000) {
    const loc = locationFromEnv();
    return { ...memo.data, hebrewDate: hebrewDate(loc, new Date()), generatedAt: new Date().toISOString() };
  }
  const data = await fetchShabbatInfo();
  if (data.source === "hebcal") memo = { at: Date.now(), data };
  return data;
}

async function fetchShabbatInfo(): Promise<ShabbatInfo> {
  const loc = locationFromEnv();
  const now = new Date();
  if (Date.now() - lastFailure < 10 * 60 * 1000) return localShabbatInfo(loc, now);
  try {
    const p = new URLSearchParams({ cfg: "json", lg: "s", leyning: "off", b: String(loc.candleMinutes) });
    if (loc.geonameid) p.set("geonameid", loc.geonameid);
    else {
      p.set("latitude", String(loc.lat));
      p.set("longitude", String(loc.lng));
      p.set("tzid", loc.tzid);
    }
    if (loc.havdalahMinutes != null) p.set("m", String(loc.havdalahMinutes));
    else p.set("M", "on");

    const start = localToday(loc.tzid, now);
    const end = new Date(start);
    end.setDate(end.getDate() + 60);
    const h = new URLSearchParams({
      v: "1", cfg: "json", maj: "on", min: "on", mod: "on", nx: "on", mf: "on", ss: "on",
      s: "off", c: "off", i: "off", lg: "s", start: isoDay(start), end: isoDay(end),
    });

    const [shabbat, cal] = await Promise.all([getJson(`${HEBCAL}/shabbat?${p}`), getJson(`${HEBCAL}/hebcal?${h}`)]);
    const items = shabbat.items ?? [];
    const candles = items.find((i) => i.category === "candles");
    const havdalah = items.find((i) => i.category === "havdalah");
    const parasha = items.find((i) => i.category === "parashat");

    const seen = new Set<string>();
    const holidays: HolidayItem[] = (cal.items ?? [])
      .filter((i) => ["holiday", "roshchodesh"].includes(i.category))
      .map((i) => ({
        date: i.date.slice(0, 10),
        en: i.title,
        fr: holidayToFrench(i.title),
        he: i.hebrew ?? "",
        category: i.category === "roshchodesh" ? "roshchodesh" : i.subcat ?? "minor",
      }))
      .filter((x) => (seen.has(x.en) ? false : (seen.add(x.en), true)))
      .slice(0, 12);

    return {
      source: "hebcal",
      location: loc,
      parasha: parasha
        ? { en: parasha.title, fr: parashaToFrench(parasha.title), he: parasha.hebrew ?? "", date: parasha.date.slice(0, 10) }
        : null,
      candleLighting: candles ? new Date(candles.date).toISOString() : null,
      havdalah: havdalah ? new Date(havdalah.date).toISOString() : null,
      hebrewDate: hebrewDate(loc, now),
      holidays,
      generatedAt: now.toISOString(),
    };
  } catch (err) {
    lastFailure = Date.now();
    console.warn("[hebcal] falling back to local calculation:", (err as Error).message);
    return localShabbatInfo(loc, now);
  }
}
