"use client";

import { useI18n } from "@/lib/i18n/I18nProvider";
import { useShabbat } from "@/lib/useShabbat";
import { formatDate, formatTime } from "@/lib/format";
import { PageHeader } from "@/components/ui/PageHeader";
import { Reveal } from "@/components/ui/Reveal";
import { CandleIcon, StarIcon } from "@/components/widgets/ShabbatWidget";

const catStyle: Record<string, string> = {
  major: "border-gold/60 text-gold-light",
  roshchodesh: "border-sky-300/40 text-sky-200",
  fast: "border-rose-300/40 text-rose-200",
  shabbat: "border-violet-300/40 text-violet-200",
  modern: "border-emerald-300/40 text-emerald-200",
  minor: "border-white/20 text-cream-dim",
};

export function ShabbatPage() {
  const { t, locale, intl } = useI18n();
  const { data, error } = useShabbat();
  const tz = data?.location.tzid;

  return (
    <div className="mx-auto max-w-5xl">
      <PageHeader eyebrow={t.nav.shabbat} title={t.shabbat.title} subtitle={t.shabbat.subtitle} hebrew="שבת שלום" />

      {!data ? (
        error ? (
          <p className="glass p-8 text-center text-cream-dim">{t.common.error}</p>
        ) : (
          <div className="grid gap-6">
            <div className="h-56 animate-pulse rounded-3xl bg-white/5" />
            <div className="grid gap-6 sm:grid-cols-2"><div className="h-40 animate-pulse rounded-3xl bg-white/5" /><div className="h-40 animate-pulse rounded-3xl bg-white/5" /></div>
          </div>
        )
      ) : (
        <div className="grid gap-6">
          <Reveal>
            <section className="glass-gold relative overflow-hidden p-8 text-center sm:p-12">
              <div aria-hidden className="pointer-events-none absolute inset-x-0 -top-24 mx-auto h-64 w-2/3 rounded-full bg-gold/20 blur-3xl" />
              <p className="eyebrow relative">{t.shabbat.parasha}</p>
              {data.parasha ? (
                <div className="relative">
                  <p className="mt-5 font-hebrew text-5xl text-gold-light sm:text-6xl" lang="he" dir="rtl">{data.parasha.he}</p>
                  <p className="mt-4 font-serif text-3xl font-semibold text-cream sm:text-4xl">{locale === "fr" ? data.parasha.fr : data.parasha.en}</p>
                  <p className="mt-1 text-cream-dim">{locale === "fr" ? data.parasha.en : data.parasha.fr}</p>
                  <p className="mt-4 text-sm text-cream/60">{formatDate(data.parasha.date, intl, { year: "numeric" })}</p>
                </div>
              ) : (
                <p className="mt-4 text-cream-dim">—</p>
              )}
            </section>
          </Reveal>

          <div className="grid gap-6 sm:grid-cols-2">
            <Reveal delay={0.05}>
              <TimeTile icon={<CandleIcon className="h-6 w-6" />} label={t.shabbat.candles} iso={data.candleLighting} tz={tz} />
            </Reveal>
            <Reveal delay={0.1}>
              <TimeTile icon={<StarIcon className="h-6 w-6" />} label={t.shabbat.havdalah} iso={data.havdalah} tz={tz} />
            </Reveal>
          </div>

          <div className="grid gap-6 md:grid-cols-[1fr_1.6fr]">
            <Reveal delay={0.1}>
              <section className="glass h-full p-6">
                <p className="eyebrow">{t.shabbat.hebrewDate}</p>
                <p className="mt-4 font-hebrew text-4xl text-gold-light" lang="he" dir="rtl">{data.hebrewDate.he}</p>
                <p className="mt-2 font-serif text-2xl">{locale === "fr" ? data.hebrewDate.fr : data.hebrewDate.en}</p>
                <p className="mt-1 text-sm text-cream-dim">{formatDate(new Date(), intl, { year: "numeric" }, tz)}</p>
                <dl className="mt-6 space-y-1 border-t border-white/10 pt-4 text-xs text-cream/60">
                  <div className="flex justify-between gap-2"><dt>{t.shabbat.location}</dt><dd className="text-right text-cream-dim">{data.location.name}</dd></div>
                  <div className="flex justify-between gap-2"><dt>{t.shabbat.source}</dt><dd className="text-right text-cream-dim">{data.source === "hebcal" ? t.shabbat.sourceApi : t.shabbat.sourceLocal}</dd></div>
                </dl>
              </section>
            </Reveal>
            <Reveal delay={0.15}>
              <section className="glass h-full p-6">
                <p className="eyebrow">{t.shabbat.holidays}</p>
                {data.holidays.length === 0 ? (
                  <p className="mt-4 text-cream-dim">{t.shabbat.noHolidays}</p>
                ) : (
                  <ul className="mt-4 divide-y divide-white/5">
                    {data.holidays.map((h) => (
                      <li key={h.date + h.en} className="flex items-center justify-between gap-4 py-3">
                        <div className="min-w-0">
                          <p className="font-medium text-cream">{locale === "fr" ? h.fr : h.en}</p>
                          <p className="text-xs text-cream/50">{formatDate(h.date, intl)}</p>
                        </div>
                        <span className={`shrink-0 rounded-full border px-3 py-1 font-hebrew text-sm ${catStyle[h.category] ?? catStyle.minor}`} lang="he" dir="rtl">{h.he}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </section>
            </Reveal>
          </div>
        </div>
      )}
    </div>
  );
}

function TimeTile({ icon, label, iso, tz }: { icon: React.ReactNode; label: string; iso: string | null; tz?: string }) {
  const { intl } = useI18n();
  return (
    <section className="glass flex h-full items-center gap-5 p-6">
      <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border border-gold/40 bg-gold/10 text-gold-light">{icon}</span>
      <div>
        <p className="text-sm text-cream-dim">{label}</p>
        <p className="font-serif text-4xl font-semibold text-gold-light tabular-nums">{iso ? formatTime(iso, intl, tz) : "—"}</p>
        {iso && <p className="text-xs text-cream/60 first-letter:uppercase">{formatDate(iso, intl, {}, tz)}</p>}
      </div>
    </section>
  );
}
