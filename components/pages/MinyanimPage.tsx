"use client";

import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useI18n } from "@/lib/i18n/I18nProvider";
import { useShabbat } from "@/lib/useShabbat";
import { DEFAULT_LOCATION, resolveTime, schedule, type Minyan, type Prayer } from "@/lib/minyanim";
import { localToday } from "@/lib/jewish";
import { formatClock, formatTime } from "@/lib/format";
import { PageHeader } from "@/components/ui/PageHeader";
import { NextMinyan } from "@/components/widgets/NextMinyan";

type Tab = "weekday" | "shabbat" | "roshChodesh" | "holidays";
const prayers: Prayer[] = ["shacharit", "mincha", "arvit"];

export function MinyanimPage() {
  const { t } = useI18n();
  const [tab, setTab] = useState<Tab>("weekday");
  const tabs: Tab[] = ["weekday", "shabbat", "roshChodesh", "holidays"];

  return (
    <div className="mx-auto max-w-5xl">
      <PageHeader eyebrow={t.nav.minyanim} title={t.minyanim.title} subtitle={t.minyanim.subtitle} hebrew="זמני תפילות" />

      <div className="mx-auto mb-8 max-w-md"><NextMinyan /></div>

      <div role="tablist" aria-label={t.minyanim.title} className="glass mx-auto mb-8 flex w-fit max-w-full gap-1 overflow-x-auto rounded-full p-1.5">
        {tabs.map((k) => (
          <button
            key={k}
            role="tab"
            id={`tab-${k}`}
            aria-selected={tab === k}
            aria-controls={`panel-${k}`}
            onClick={() => setTab(k)}
            className={`relative shrink-0 rounded-full px-4 py-2 text-sm font-medium transition-colors sm:px-6 ${tab === k ? "text-navy-950" : "text-cream/80 hover:text-cream"}`}
          >
            {tab === k && <motion.span layoutId="minyan-tab" className="absolute inset-0 rounded-full bg-gold" transition={{ type: "spring", stiffness: 380, damping: 32 }} />}
            <span className="relative">{t.minyanim.tabs[k]}</span>
          </button>
        ))}
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={tab}
          role="tabpanel"
          id={`panel-${tab}`}
          aria-labelledby={`tab-${tab}`}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.3 }}
          className="grid gap-6 md:grid-cols-3"
        >
          {prayers.map((p) => (
            <PrayerColumn key={p} prayer={p} items={schedule[tab].filter((m) => m.prayer === p)} tab={tab} />
          ))}
        </motion.div>
      </AnimatePresence>

      <p className="mt-8 text-center text-sm text-cream/60">{t.minyanim.note}</p>
    </div>
  );
}

function PrayerColumn({ prayer, items, tab }: { prayer: Prayer; items: Minyan[]; tab: Tab }) {
  const { t } = useI18n();
  return (
    <section className="glass p-6">
      <h2 className="flex items-center justify-between border-b border-white/10 pb-3 font-serif text-2xl font-semibold text-gold-light">
        {t.minyanim.prayers[prayer]}
        <span className="font-hebrew text-lg text-cream/50" lang="he" dir="rtl">{{ shacharit: "שחרית", mincha: "מנחה", arvit: "ערבית" }[prayer]}</span>
      </h2>
      {items.length === 0 ? (
        <p className="mt-4 text-sm text-cream/50">—</p>
      ) : (
        <ul className="mt-2 divide-y divide-white/5">
          {items.map((m) => <MinyanRow key={m.id} m={m} tab={tab} />)}
        </ul>
      )}
    </section>
  );
}

function MinyanRow({ m, tab }: { m: Minyan; tab: Tab }) {
  const { t, L, intl } = useI18n();
  const { data } = useShabbat();
  const loc = data?.location ?? DEFAULT_LOCATION;
  const [today, setToday] = useState<Date | null>(null);
  useEffect(() => setToday(localToday(loc.tzid)), [loc.tzid]);

  // For relative times, show the time for the next day on which this minyan happens
  const computed = useMemo(() => {
    if (!m.relative || !today) return null;
    for (let i = 0; i < 7; i++) {
      const d = new Date(today);
      d.setDate(d.getDate() + i);
      if (m.days.includes(d.getDay())) return resolveTime(m, d, loc);
    }
    return null;
  }, [m, today, loc]);

  const r = t.minyanim.relative;
  const relText = m.relative
    ? m.offset
      ? `${Math.abs(m.offset)} min ${m.offset < 0 ? r.before : r.after} ${r[m.relative]}`
      : `${r.at} ${r[m.relative]}`
    : null;
  const isToday = today ? m.days.includes(today.getDay()) && tab !== "holidays" && tab !== "roshChodesh" : false;

  return (
    <li className="py-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="font-medium text-cream">{L(m.label)}</p>
          <div className="mt-1.5 flex flex-wrap gap-1">
            {m.days.length === 7 ? null : m.days.map((d) => (
              <span key={d} className={`rounded-md px-1.5 py-0.5 text-[10px] font-semibold uppercase ${today?.getDay() === d && isToday ? "bg-gold/80 text-navy-950" : "bg-white/5 text-cream/60"}`}>
                {t.minyanim.weekdayNames[d]}
              </span>
            ))}
          </div>
        </div>
        <div className="text-right">
          <p className="font-serif text-2xl font-semibold text-gold-light tabular-nums">
            {m.time ? formatClock(m.time, intl) : computed ? formatTime(computed, intl, loc.tzid) : "…"}
          </p>
          {relText && <p className="text-[11px] text-cream/50">{relText}</p>}
        </div>
      </div>
      {m.notes && m.notes.length > 0 && (
        <ul className="mt-2 space-y-0.5">
          {m.notes.filter((n) => !m.relative || L(n) !== relText).map((n, i) => (
            <li key={i} className="flex gap-1.5 text-xs text-cream-dim"><span className="text-gold">·</span>{L(n)}</li>
          ))}
        </ul>
      )}
    </li>
  );
}
