"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { HDate, HebrewCalendar, flags } from "@hebcal/core";
import { useI18n } from "@/lib/i18n/I18nProvider";
import { useMinyanim } from "@/lib/useMinyanim";
import { minyanLabel, minyanNote, type LiveDay, type LivePrayer } from "@/lib/live-schedule";
import { isRoshChodesh } from "@/lib/minyanim";
import { holidayToFrench } from "@/lib/parasha-fr";
import { formatDate, formatTime } from "@/lib/format";
import { site } from "@/data/site";
import { PageHeader } from "@/components/ui/PageHeader";
import { NextMinyan } from "@/components/widgets/NextMinyan";

const prayerColor: Record<LivePrayer, string> = {
  shacharit: "bg-sky-300/15 text-sky-100 border-sky-200/30",
  mincha: "bg-amber-300/15 text-amber-100 border-amber-200/30",
  "mincha-arvit": "bg-orange-300/15 text-orange-100 border-orange-200/30",
  arvit: "bg-indigo-300/15 text-indigo-100 border-indigo-200/30",
  other: "bg-white/10 text-cream border-white/20",
};

/** Shabbat / Rosh Chodesh / holiday tags for a date */
function dayTags(iso: string, locale: "fr" | "en", t: ReturnType<typeof useI18n>["t"]) {
  const d = new Date(`${iso}T12:00:00`);
  const tags: { label: string; tone: "gold" | "sky" | "rose" }[] = [];
  if (d.getDay() === 6) tags.push({ label: t.minyanim.tabs.shabbat, tone: "gold" });
  if (isRoshChodesh(d)) tags.push({ label: t.minyanim.tabs.roshChodesh, tone: "sky" });
  const mask = flags.CHAG | flags.MINOR_HOLIDAY | flags.MAJOR_FAST | flags.MINOR_FAST | flags.CHOL_HAMOED | flags.EREV;
  for (const e of HebrewCalendar.getHolidaysOnDate(new HDate(d), false) ?? []) {
    if (!(e.getFlags() & mask) || e.getFlags() & flags.ROSH_CHODESH) continue;
    const en = e.render("en");
    tags.push({ label: locale === "fr" ? holidayToFrench(en) : en, tone: e.getFlags() & (flags.MAJOR_FAST | flags.MINOR_FAST) ? "rose" : "gold" });
  }
  return tags;
}

export function MinyanimPage() {
  const { t, locale, intl } = useI18n();
  const { data, error } = useMinyanim();
  const [selected, setSelected] = useState(0);
  const [nowMs, setNowMs] = useState<number | null>(null);
  useEffect(() => setNowMs(Date.now()), []);

  return (
    <div className="mx-auto max-w-5xl">
      <PageHeader eyebrow={t.nav.minyanim} title={t.minyanim.title} subtitle={`${t.minyanim.subtitle} · ${site.nusach[locale]}`} hebrew="זמני תפילות" />

      <div className="mx-auto mb-8 max-w-md"><NextMinyan /></div>

      {!data ? (
        error ? <p className="glass p-8 text-center text-cream-dim">{t.common.error}</p> : <div className="h-80 animate-pulse rounded-3xl bg-white/5" />
      ) : (
        <>
          {/* Day strip */}
          <div role="tablist" aria-label={t.minyanim.title} className="-mx-4 mb-6 overflow-x-auto px-4 [scrollbar-width:none]">
            <div className="mx-auto flex w-max gap-2">
              {data.days.map((d, i) => {
                const date = new Date(`${d.date}T12:00:00Z`);
                const tags = dayTags(d.date, locale, t);
                return (
                  <button
                    key={d.date}
                    role="tab"
                    aria-selected={selected === i}
                    onClick={() => setSelected(i)}
                    className={`relative flex w-[5.5rem] flex-col items-center rounded-2xl border px-1 py-2.5 transition ${
                      selected === i ? "border-gold text-navy-950" : "border-white/10 bg-navy-900/50 text-cream backdrop-blur hover:border-gold/50"
                    }`}
                  >
                    {selected === i && <motion.span layoutId="day-pill" className="absolute inset-0 rounded-2xl bg-gold" transition={{ type: "spring", stiffness: 380, damping: 32 }} />}
                    <span className="relative text-[11px] font-semibold tracking-wider uppercase opacity-80">
                      {i === 0 ? t.common.today : new Intl.DateTimeFormat(intl, { weekday: "short", timeZone: "UTC" }).format(date)}
                    </span>
                    <span className="relative font-serif text-2xl font-semibold">{date.getUTCDate()}</span>
                    <span className="relative text-[11px] opacity-70">{new Intl.DateTimeFormat(intl, { month: "short", timeZone: "UTC" }).format(date)}</span>
                    {tags.length > 0 && <span className={`relative mt-1 h-1.5 w-1.5 rounded-full ${selected === i ? "bg-navy-950" : "bg-gold"}`} />}
                  </button>
                );
              })}
            </div>
          </div>

          <DayCard day={data.days[selected]} tzid={data.tzid} nowMs={nowMs} />

          {/* Full week at a glance */}
          <section className="glass mt-6 overflow-hidden">
            <h2 className="border-b border-white/10 px-6 py-4 font-serif text-2xl font-semibold">{t.minyanim.week}</h2>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[640px] text-sm">
                <tbody>
                  {data.days.map((d, i) => (
                    <tr key={d.date} className={`border-b border-white/5 ${i === selected ? "bg-gold/5" : ""}`}>
                      <th scope="row" className="w-44 px-6 py-3 text-left align-top font-medium text-cream first-letter:uppercase">
                        {formatDate(d.date, intl, { month: "short" })}
                        {dayTags(d.date, locale, t).map((tag) => (
                          <span key={tag.label} className="mt-1 block text-[11px] font-semibold text-gold-light">{tag.label}</span>
                        ))}
                      </th>
                      <td className="px-4 py-3">
                        {d.items.length === 0 ? (
                          <span className="text-cream/40">{t.minyanim.noneListed}</span>
                        ) : (
                          <div className="flex flex-wrap gap-2">
                            {d.items.map((m) => (
                              <span key={m.at + m.label} className={`inline-flex items-center gap-2 rounded-full border px-3 py-1 ${prayerColor[m.prayer]}`}>
                                <span className="font-medium">{minyanLabel(m, locale)}</span>
                                <span className="font-serif text-base font-semibold tabular-nums">{formatTime(m.at, intl, data.tzid)}</span>
                              </span>
                            ))}
                          </div>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <p className="mt-6 text-center text-xs text-cream/50">
            {data.source === "zmanim.now" ? (
              <>
                {t.minyanim.liveSource}{" "}
                <a href={data.url} target="_blank" rel="noopener noreferrer" className="text-gold-light underline-offset-2 hover:underline">montreal.zmanim.now</a>
                {" · "}
                {t.minyanim.updated} {formatTime(data.fetchedAt, intl, data.tzid)}
              </>
            ) : (
              <>
                {t.minyanim.fallbackSource}{" "}
                <a href={data.url} target="_blank" rel="noopener noreferrer" className="text-gold-light underline-offset-2 hover:underline">montreal.zmanim.now</a>
              </>
            )}
          </p>
        </>
      )}
    </div>
  );
}

function DayCard({ day, tzid, nowMs }: { day: LiveDay; tzid: string; nowMs: number | null }) {
  const { t, locale, intl } = useI18n();
  const tags = dayTags(day.date, locale, t);
  const nextAt = nowMs != null ? day.items.find((m) => new Date(m.at).getTime() > nowMs)?.at : undefined;

  return (
    <motion.section key={day.date} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3 }} className="glass-gold p-6 sm:p-8">
      <div className="flex flex-wrap items-baseline justify-between gap-3 border-b border-white/10 pb-4">
        <h2 className="font-serif text-3xl font-semibold first-letter:uppercase">{formatDate(day.date, intl, { year: "numeric" })}</h2>
        <div className="flex flex-wrap gap-2">
          <span className="font-hebrew text-gold-light" lang="he" dir="rtl">{new HDate(new Date(`${day.date}T12:00:00`)).renderGematriya(true)}</span>
          {tags.map((tag) => (
            <span key={tag.label} className={`rounded-full border px-3 py-0.5 text-xs font-semibold ${tag.tone === "rose" ? "border-rose-300/40 text-rose-200" : tag.tone === "sky" ? "border-sky-300/40 text-sky-200" : "border-gold/50 text-gold-light"}`}>
              {tag.label}
            </span>
          ))}
        </div>
      </div>
      {day.items.length === 0 ? (
        <p className="py-8 text-center text-cream-dim">{t.minyanim.noneListed}</p>
      ) : (
        <ul className="divide-y divide-white/5">
          {day.items.map((m) => {
            const note = minyanNote(m, locale);
            const isNext = m.at === nextAt;
            return (
              <li key={m.at + m.label} className={`flex items-center justify-between gap-4 py-4 ${isNext ? "-mx-3 rounded-2xl bg-gold/10 px-3" : ""}`}>
                <div className="flex items-center gap-3">
                  <span className={`rounded-full border px-3 py-1 text-sm font-semibold ${prayerColor[m.prayer]}`}>{minyanLabel(m, locale)}</span>
                  {note && <span className="text-sm text-cream-dim italic">{note}</span>}
                  {isNext && <span className="text-[11px] font-bold tracking-widest text-gold uppercase">{t.home.nextMinyan}</span>}
                </div>
                <span className="font-serif text-3xl font-semibold text-gold-light tabular-nums">{formatTime(m.at, intl, tzid)}</span>
              </li>
            );
          })}
        </ul>
      )}
    </motion.section>
  );
}
