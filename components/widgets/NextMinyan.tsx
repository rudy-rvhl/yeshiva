"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useI18n } from "@/lib/i18n/I18nProvider";
import { useMinyanim } from "@/lib/useMinyanim";
import { minyanLabel, minyanNote, type LiveMinyan } from "@/lib/live-schedule";
import { formatTime } from "@/lib/format";

export function NextMinyan() {
  const { t, locale, intl } = useI18n();
  const { data, error } = useMinyanim();
  const [now, setNow] = useState<Date | null>(null);

  useEffect(() => {
    setNow(new Date());
    const id = setInterval(() => setNow(new Date()), 30_000);
    return () => clearInterval(id);
  }, []);

  let next: { m: LiveMinyan; dayOffset: number } | null | undefined = undefined;
  if (data && now) {
    next = null;
    outer: for (let i = 0; i < data.days.length; i++)
      for (const m of data.days[i].items)
        if (new Date(m.at).getTime() > now.getTime()) {
          next = { m, dayOffset: i };
          break outer;
        }
  }

  const at = next ? new Date(next.m.at) : null;
  const mins = at && now ? Math.max(0, Math.round((at.getTime() - now.getTime()) / 60000)) : 0;
  const countdown = mins < 60 ? `${mins} min` : `${Math.floor(mins / 60)} h ${String(mins % 60).padStart(2, "0")}`;
  const dayLabel = next && at
    ? next.dayOffset === 0 ? t.common.today : next.dayOffset === 1 ? t.common.tomorrow : new Intl.DateTimeFormat(intl, { weekday: "long", timeZone: data?.tzid }).format(at)
    : "";
  const note = next ? minyanNote(next.m, locale) : "";

  return (
    <Link href="/minyanim" className="glass group block p-6 transition hover:border-gold/40">
      <div className="flex items-center justify-between">
        <p className="eyebrow">{t.home.nextMinyan}</p>
        <span className="relative flex h-2.5 w-2.5">
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-gold opacity-60" />
          <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-gold" />
        </span>
      </div>
      {next === undefined ? (
        error ? <p className="mt-4 text-cream-dim">{t.common.error}</p> : <div className="mt-4 h-16 animate-pulse rounded-xl bg-white/5" />
      ) : next === null || !at ? (
        <p className="mt-4 text-cream-dim">{t.minyanim.noneThisWeek}</p>
      ) : (
        <div className="mt-3">
          <p className="font-serif text-2xl text-cream">{minyanLabel(next.m, locale)}</p>
          <p className="mt-1 font-serif text-5xl font-semibold text-gold-light tabular-nums">{formatTime(at, intl, data?.tzid)}</p>
          <p className="mt-2 text-sm text-cream-dim first-letter:uppercase">
            {dayLabel}
            {next.dayOffset === 0 && <> · {t.home.in} {countdown}</>}
          </p>
          {note && <p className="mt-3 text-xs text-cream/60">{note}</p>}
        </div>
      )}
    </Link>
  );
}
