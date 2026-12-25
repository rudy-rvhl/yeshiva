"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useI18n } from "@/lib/i18n/I18nProvider";
import { useShabbat } from "@/lib/useShabbat";
import { DEFAULT_LOCATION, nextMinyan, type Upcoming } from "@/lib/minyanim";
import { localToday } from "@/lib/jewish";
import { formatTime } from "@/lib/format";

export function NextMinyan() {
  const { t, L, intl } = useI18n();
  const { data } = useShabbat();
  const loc = data?.location ?? DEFAULT_LOCATION;
  const [next, setNext] = useState<Upcoming | null | undefined>(undefined);
  const [now, setNow] = useState<Date | null>(null);

  useEffect(() => {
    const tick = () => {
      const n = new Date();
      setNow(n);
      setNext(nextMinyan(n, loc, localToday(loc.tzid, n)));
    };
    tick();
    const id = setInterval(tick, 30_000);
    return () => clearInterval(id);
  }, [loc]);

  const mins = next && now ? Math.max(0, Math.round((next.at.getTime() - now.getTime()) / 60000)) : 0;
  const countdown = mins < 60 ? `${mins} min` : `${Math.floor(mins / 60)} h ${String(mins % 60).padStart(2, "0")}`;
  const dayLabel = next ? (next.dayOffset === 0 ? t.common.today : next.dayOffset === 1 ? t.common.tomorrow : new Intl.DateTimeFormat(intl, { weekday: "long" }).format(next.at)) : "";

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
        <div className="mt-4 h-16 animate-pulse rounded-xl bg-white/5" />
      ) : next === null ? (
        <p className="mt-4 text-cream-dim">{t.home.noMoreToday}</p>
      ) : (
        <div className="mt-3">
          <p className="font-serif text-2xl text-cream">{L(next.minyan.label)}</p>
          <p className="mt-1 font-serif text-5xl font-semibold text-gold-light tabular-nums">{formatTime(next.at, intl, loc.tzid)}</p>
          <p className="mt-2 text-sm text-cream-dim">
            {dayLabel}
            {next.dayOffset === 0 && <> · {t.home.in} {countdown}</>}
          </p>
          {next.minyan.notes?.[0] && <p className="mt-3 text-xs text-cream/60">{L(next.minyan.notes[0])}</p>}
        </div>
      )}
    </Link>
  );
}
