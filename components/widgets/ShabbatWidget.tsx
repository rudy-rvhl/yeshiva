"use client";

import Link from "next/link";
import { useI18n } from "@/lib/i18n/I18nProvider";
import { useShabbat } from "@/lib/useShabbat";
import { formatTime } from "@/lib/format";

export function ShabbatWidget() {
  const { t, locale, intl } = useI18n();
  const { data, error } = useShabbat();
  const tz = data?.location.tzid;

  return (
    <Link href="/shabbat" className="glass-gold group block p-6 transition hover:border-gold/60">
      <p className="eyebrow">{t.home.thisShabbat}</p>
      {!data ? (
        error ? <p className="mt-4 text-cream-dim">{t.common.error}</p> : <div className="mt-4 h-24 animate-pulse rounded-xl bg-white/5" />
      ) : (
        <>
          {data.parasha && (
            <div className="mt-3 flex items-baseline justify-between gap-3">
              <p className="font-serif text-2xl text-cream">{locale === "fr" ? data.parasha.fr : data.parasha.en}</p>
              <p className="font-hebrew text-xl text-gold-light" lang="he" dir="rtl">{data.parasha.he}</p>
            </div>
          )}
          <dl className="mt-4 grid grid-cols-2 gap-3">
            <div className="rounded-2xl bg-navy-950/40 p-3">
              <dt className="flex items-center gap-1.5 text-xs text-cream-dim"><CandleIcon /> {t.shabbat.candles}</dt>
              <dd className="mt-1 font-serif text-2xl font-semibold text-gold-light tabular-nums">{data.candleLighting ? formatTime(data.candleLighting, intl, tz) : "—"}</dd>
            </div>
            <div className="rounded-2xl bg-navy-950/40 p-3">
              <dt className="flex items-center gap-1.5 text-xs text-cream-dim"><StarIcon /> {t.shabbat.havdalah}</dt>
              <dd className="mt-1 font-serif text-2xl font-semibold text-gold-light tabular-nums">{data.havdalah ? formatTime(data.havdalah, intl, tz) : "—"}</dd>
            </div>
          </dl>
          <p className="mt-3 text-xs text-cream/60">
            {locale === "fr" ? data.hebrewDate.fr : data.hebrewDate.en} · <span lang="he" dir="rtl" className="font-hebrew">{data.hebrewDate.he}</span>
          </p>
        </>
      )}
    </Link>
  );
}

export function CandleIcon({ className = "h-3.5 w-3.5" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden>
      <path d="M12 2c1.5 2 2 3.2 2 4.2A2 2 0 0 1 12 8a2 2 0 0 1-2-1.8C10 5.2 10.5 4 12 2Z" fill="currentColor" stroke="none" />
      <rect x="9" y="10" width="6" height="11" rx="1" />
    </svg>
  );
}
export function StarIcon({ className = "h-3.5 w-3.5" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden>
      <path d="m12 2 2.6 6.4L21 9l-5 4.4L17.6 20 12 16.6 6.4 20 8 13.4 3 9l6.4-.6Z" />
    </svg>
  );
}
