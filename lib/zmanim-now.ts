import "server-only";
import { localToday, isoDay, locationFromEnv } from "./jewish";
import { minyanimForDay, resolveTime, zonedTime } from "./minyanim";
import type { LiveDay, LiveMinyan, LiveSchedule, LivePrayer } from "./live-schedule";

/**
 * Reads the Yeshiva's minyan calendar on montreal.zmanim.now (one page per day)
 * and turns it into structured data. Cached for 30 minutes, so any change made
 * on zmanim.now shows up on the website automatically.
 */
export const ZMANIM_NOW_URL = process.env.ZMANIM_NOW_URL || "https://montreal.zmanim.now/beth-yosef-meir-rav-cremesi";
const REVALIDATE = 1800;
const DAYS = 7; // zmanim.now publishes today + the next 6 days

const decode = (s: string) =>
  s.replace(/&amp;/g, "&").replace(/&#0?39;|&apos;/g, "'").replace(/&quot;/g, '"').replace(/&rsquo;/g, "’").replace(/&nbsp;/g, " ").replace(/&lt;/g, "<").replace(/&gt;/g, ">");

function prayerOf(label: string): LivePrayer {
  const l = label.toLowerCase();
  if (/mincha|minha/.test(l) && /maariv|arvit|ma'ariv/.test(l)) return "mincha-arvit";
  if (/shachar|shahar|vatikin|netz/.test(l)) return "shacharit";
  if (/mincha|minha/.test(l)) return "mincha";
  if (/maariv|arvit|ma'ariv/.test(l)) return "arvit";
  return "other";
}

/** "8:15 AM" → "08:15" */
function to24h(t: string) {
  const m = t.trim().match(/^(\d{1,2}):(\d{2})\s*([AP]M)?$/i);
  if (!m) return null;
  let h = Number(m[1]);
  const ap = m[3]?.toUpperCase();
  if (ap === "PM" && h < 12) h += 12;
  if (ap === "AM" && h === 12) h = 0;
  return `${String(h).padStart(2, "0")}:${m[2]}`;
}

export function parseDayPage(html: string): { type: string; time: string; note: string }[] {
  const rows: { type: string; time: string; note: string }[] = [];
  for (const li of html.split(/<li data-schedule-row/).slice(1)) {
    const block = li.split("</li>")[0];
    const type = block.match(/data-type-pill[^>]*>([^<]+)</)?.[1];
    const time = block.match(/data-time="([^"]+)"/)?.[1];
    const detail = block.match(/data-schedule-detail[^>]*>([\s\S]*?)<\/span>\s*<span aria-hidden/)?.[1] ?? "";
    const note = decode(detail.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim());
    const hhmm = time && to24h(decode(time));
    if (type && hhmm) rows.push({ type: decode(type).trim(), time: hhmm, note });
  }
  return rows;
}

async function fetchDay(date: string) {
  const res = await fetch(`${ZMANIM_NOW_URL}/${date}`, {
    next: { revalidate: REVALIDATE },
    headers: { "User-Agent": "Mozilla/5.0 (compatible; YeshivaWebsite/1.0)" },
    signal: AbortSignal.timeout(8000),
  });
  if (!res.ok) throw new Error(`zmanim.now ${res.status}`);
  const html = await res.text();
  if (!html.includes("data-day-strip")) throw new Error("zmanim.now page layout changed");
  return parseDayPage(html);
}

let lastFailure = 0;
/** In-memory cache (per server instance) — also works on hosts without Next's fetch cache, e.g. Cloudflare */
let memo: { at: number; day: string; data: LiveSchedule } | null = null;

export async function getLiveSchedule(now = new Date()): Promise<LiveSchedule> {
  const todayKey = isoDay(localToday(locationFromEnv().tzid, now));
  if (memo && memo.day === todayKey && Date.now() - memo.at < REVALIDATE * 1000) return memo.data;
  const data = await loadSchedule(now);
  if (data.source === "zmanim.now") memo = { at: Date.now(), day: todayKey, data };
  return data;
}

async function loadSchedule(now: Date): Promise<LiveSchedule> {
  const loc = locationFromEnv();
  const today = localToday(loc.tzid, now);
  const dates = Array.from({ length: DAYS }, (_, i) => {
    const d = new Date(today);
    d.setDate(d.getDate() + i);
    return d;
  });

  if (Date.now() - lastFailure > 5 * 60 * 1000) {
    try {
      const pages = await Promise.all(dates.map((d) => fetchDay(isoDay(d))));
      const days: LiveDay[] = dates.map((d, i) => ({
        date: isoDay(d),
        items: pages[i]
          .map<LiveMinyan>((r) => ({
            label: r.type,
            prayer: prayerOf(r.type),
            time: r.time,
            at: zonedTime(d, r.time, loc.tzid).toISOString(),
            note: r.note,
          }))
          .sort((a, b) => a.at.localeCompare(b.at)),
      }));
      return { source: "zmanim.now", url: ZMANIM_NOW_URL, tzid: loc.tzid, days, fetchedAt: now.toISOString() };
    } catch (err) {
      lastFailure = Date.now();
      console.warn("[zmanim.now] using data/minyanim.json instead:", (err as Error).message);
    }
  }

  // Fallback: the schedule kept in data/minyanim.json
  const days: LiveDay[] = dates.map((d) => ({
    date: isoDay(d),
    items: minyanimForDay(d)
      .map<LiveMinyan>((m) => {
        const at = resolveTime(m, d, loc);
        const hhmm = new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", hourCycle: "h23", timeZone: loc.tzid }).format(at);
        return { label: m.label.en, labelFr: m.label.fr, prayer: m.prayer, time: hhmm, at: at.toISOString(), note: m.notes?.[0]?.en ?? "", noteFr: m.notes?.[0]?.fr };
      })
      .sort((a, b) => a.at.localeCompare(b.at)),
  }));
  return { source: "fallback", url: ZMANIM_NOW_URL, tzid: loc.tzid, days, fetchedAt: now.toISOString() };
}
