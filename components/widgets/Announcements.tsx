"use client";

import { useEffect, useState } from "react";
import { useI18n } from "@/lib/i18n/I18nProvider";
import type { Bi } from "@/lib/i18n/config";
import { formatClock, formatDate } from "@/lib/format";
import raw from "@/data/announcements.json";

export type Announcement = {
  id: string;
  type: string;
  title: Bi;
  description: Bi;
  date: string;
  time?: string;
  location?: Bi;
  highlight?: boolean;
};

const all = (raw as unknown as { announcements: Announcement[] }).announcements;

function useUpcoming() {
  // computed after mount so the list is always relative to the visitor's "today"
  const [list, setList] = useState<Announcement[] | null>(null);
  useEffect(() => {
    const today = new Date();
    const iso = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`;
    setList(all.filter((a) => a.date >= iso).sort((a, b) => a.date.localeCompare(b.date)));
  }, []);
  return list;
}

const typeIcon: Record<string, string> = { "melave-malka": "🕯", hilloula: "✡", holiday: "📜", speaker: "🎙" };

export function AnnouncementBanner() {
  const { L, intl } = useI18n();
  const list = useUpcoming();
  const a = list?.find((x) => x.highlight);
  if (!a) return null;
  return (
    <div className="mx-auto mb-8 max-w-4xl">
      <div className="relative overflow-hidden rounded-full border border-gold/40 bg-gold/10 px-5 py-2.5 text-center text-sm backdrop-blur-md">
        <span aria-hidden className="absolute inset-0 animate-shimmer bg-[linear-gradient(110deg,transparent_30%,rgba(236,211,140,0.15)_50%,transparent_70%)] bg-[length:200%_100%]" />
        <span className="relative">
          <span className="font-semibold text-gold-light">{L(a.title)}</span>
          <span className="text-cream/80"> · {formatDate(a.date, intl)}{a.time ? ` · ${formatClock(a.time, intl)}` : ""}</span>
        </span>
      </div>
    </div>
  );
}

export function AnnouncementList({ limit }: { limit?: number }) {
  const { t, L, intl } = useI18n();
  const list = useUpcoming();
  if (!list) return <div className="h-40 animate-pulse rounded-3xl bg-white/5" />;
  const items = limit ? list.slice(0, limit) : list;
  if (!items.length) return <p className="glass p-6 text-cream-dim">{t.home.noAnnouncements}</p>;
  return (
    <ul className="grid gap-4 md:grid-cols-2">
      {items.map((a) => {
        const d = new Date(`${a.date}T12:00:00Z`);
        return (
          <li key={a.id} className="glass flex gap-5 p-5 transition hover:border-gold/40">
            <div className="flex h-20 w-16 shrink-0 flex-col items-center justify-center rounded-2xl border border-gold/30 bg-navy-950/50">
              <span className="text-xs tracking-widest text-gold uppercase">{new Intl.DateTimeFormat(intl, { month: "short", timeZone: "UTC" }).format(d)}</span>
              <span className="font-serif text-3xl font-semibold text-cream">{d.getUTCDate()}</span>
            </div>
            <div className="min-w-0">
              <p className="font-serif text-xl font-semibold text-cream">
                <span aria-hidden className="mr-1.5">{typeIcon[a.type] ?? "•"}</span>
                {L(a.title)}
              </p>
              <p className="mt-1 text-sm text-cream-dim">{L(a.description)}</p>
              <p className="mt-2 text-xs text-gold-light/80">
                {formatDate(a.date, intl)}
                {a.time && ` · ${formatClock(a.time, intl)}`}
                {a.location && ` · ${L(a.location)}`}
              </p>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
