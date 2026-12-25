"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useI18n } from "@/lib/i18n/I18nProvider";
import type { Bi } from "@/lib/i18n/config";
import { formatDate } from "@/lib/format";
import { PageHeader } from "@/components/ui/PageHeader";
import raw from "@/data/shiurim.json";

type Category = "parasha" | "halacha" | "mussar" | "talmud" | "holidays";
type Shiur = {
  id: string;
  title: Bi;
  description: Bi;
  category: Category;
  platform: "youtube" | "vimeo" | "torahbox";
  /** youtube / vimeo */
  videoId?: string;
  /** torahbox: page URL and thumbnail */
  url?: string;
  thumbnail?: string;
  date: string;
  duration?: string;
  speaker?: Bi;
};

const shiurim = (raw as unknown as { shiurim: Shiur[] }).shiurim.slice().sort((a, b) => b.date.localeCompare(a.date));
// categories without any shiur are hidden from the filter bar
const categories = (["parasha", "halacha", "mussar", "talmud", "holidays"] as Category[]).filter((c) => shiurim.some((s) => s.category === c));
const isExternal = (s: Shiur) => s.platform === "torahbox";
const isPlaceholder = (s: Shiur) => (isExternal(s) ? !s.url : !s.videoId || s.videoId.startsWith("REPLACE"));

const thumb = (s: Shiur) =>
  s.thumbnail ??
  (s.platform === "youtube" ? `https://i.ytimg.com/vi/${s.videoId}/hqdefault.jpg` : `https://vumbnail.com/${s.videoId}.jpg`);
const embed = (s: Shiur) =>
  s.platform === "youtube"
    ? `https://www.youtube-nocookie.com/embed/${s.videoId}?autoplay=1&rel=0&modestbranding=1`
    : `https://player.vimeo.com/video/${s.videoId}?autoplay=1&title=0&byline=0&portrait=0`;

export function ShiurimPage() {
  const { t, L, intl } = useI18n();
  const [q, setQ] = useState("");
  const [cat, setCat] = useState<Category | "all">("all");
  const [active, setActive] = useState<Shiur | null>(null);

  const filtered = useMemo(() => {
    const needle = q.trim().toLowerCase().normalize("NFD").replace(/\p{Diacritic}/gu, "");
    return shiurim.filter((s) => {
      if (cat !== "all" && s.category !== cat) return false;
      if (!needle) return true;
      const hay = [s.title.fr, s.title.en, s.description.fr, s.description.en, s.speaker?.fr ?? "", t.shiurim.categories[s.category]]
        .join(" ")
        .toLowerCase()
        .normalize("NFD")
        .replace(/\p{Diacritic}/gu, "");
      return hay.includes(needle);
    });
  }, [q, cat, t]);

  return (
    <div className="mx-auto max-w-6xl">
      <PageHeader eyebrow={t.nav.shiurim} title={t.shiurim.title} subtitle={t.shiurim.subtitle} hebrew="שיעורים" />

      <div className="glass mb-8 flex flex-col gap-4 p-4 md:flex-row md:items-center">
        <label className="relative flex-1">
          <span className="sr-only">{t.shiurim.search}</span>
          <svg viewBox="0 0 24 24" className="pointer-events-none absolute top-1/2 left-4 h-4 w-4 -translate-y-1/2 text-cream/50" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
            <circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" />
          </svg>
          <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder={t.shiurim.search} className="field pl-11" />
        </label>
        <div className="flex flex-wrap gap-2" role="group" aria-label="Categories">
          {(["all", ...categories] as const).map((c) => (
            <button
              key={c}
              type="button"
              aria-pressed={cat === c}
              onClick={() => setCat(c)}
              className={`rounded-full border px-4 py-2 text-sm transition ${cat === c ? "border-gold bg-gold text-navy-950" : "border-white/15 text-cream/80 hover:border-gold/50"}`}
            >
              {c === "all" ? t.shiurim.all : t.shiurim.categories[c]}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <p className="glass p-10 text-center text-cream-dim">{t.shiurim.none}</p>
      ) : (
        <motion.ul layout className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          <AnimatePresence>
            {filtered.map((s) => (
              <motion.li key={s.id} layout initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.96 }} transition={{ duration: 0.25 }}>
                <CardShell shiur={s} onPlay={() => setActive(s)}>
                  <div className="relative aspect-video overflow-hidden bg-navy-800">
                    <div className="absolute inset-0 flex items-center justify-center bg-[radial-gradient(circle_at_30%_20%,#1a2a4d,#050a16)]">
                      <span className="font-hebrew text-5xl text-gold/40" lang="he">שיעור</span>
                    </div>
                    {isPlaceholder(s) ? null : (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={thumb(s)}
                        alt=""
                        loading="lazy"
                        referrerPolicy="no-referrer"
                        onError={(e) => (e.currentTarget.style.visibility = "hidden")}
                        className="absolute inset-0 h-full w-full object-cover transition duration-700 group-hover:scale-105"
                      />
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-navy-950/90 via-transparent to-transparent" />
                    <span className="absolute inset-0 flex items-center justify-center">
                      <span className="flex h-14 w-14 items-center justify-center rounded-full bg-gold/90 text-navy-950 shadow-[0_0_30px_rgba(212,175,55,0.6)] transition group-hover:scale-110">
                        {isExternal(s) ? (
                          <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2.4" aria-hidden><path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5" /></svg>
                        ) : (
                          <svg viewBox="0 0 24 24" className="ml-0.5 h-6 w-6" fill="currentColor" aria-hidden><path d="M8 5v14l11-7z" /></svg>
                        )}
                      </span>
                    </span>
                    <span className="absolute top-3 left-3 rounded-full bg-navy-950/70 px-3 py-1 text-xs font-semibold text-gold-light backdrop-blur">{t.shiurim.categories[s.category]}</span>
                    {s.duration && <span className="absolute right-3 bottom-3 rounded-md bg-black/70 px-2 py-0.5 text-xs text-cream tabular-nums">{s.duration}</span>}
                  </div>
                  <div className="p-5">
                    <h2 className="font-serif text-xl leading-snug font-semibold text-cream">{L(s.title)}</h2>
                    <p className="mt-2 line-clamp-2 text-sm text-cream-dim">{L(s.description)}</p>
                    <p className="mt-3 text-xs text-cream/50">{formatDate(s.date, intl, { year: "numeric" })}{s.speaker && ` · ${L(s.speaker)}`}</p>
                    {isExternal(s) && <p className="mt-2 text-xs font-semibold text-gold-light">{t.shiurim.watchOn} ↗</p>}
                  </div>
                </CardShell>
              </motion.li>
            ))}
          </AnimatePresence>
        </motion.ul>
      )}

      <AnimatePresence>{active && <PlayerModal shiur={active} onClose={() => setActive(null)} />}</AnimatePresence>
    </div>
  );
}

/** YouTube/Vimeo cards open the in-site player; Torah-Box cards open torah-box.com in a new tab */
function CardShell({ shiur, onPlay, children }: { shiur: Shiur; onPlay: () => void; children: React.ReactNode }) {
  const cls = "glass group block h-full w-full overflow-hidden text-left transition hover:border-gold/50";
  if (isExternal(shiur))
    return (
      <a href={shiur.url} target="_blank" rel="noopener noreferrer" className={cls}>
        {children}
      </a>
    );
  return (
    <button type="button" onClick={onPlay} className={cls}>
      {children}
    </button>
  );
}

function PlayerModal({ shiur, onClose }: { shiur: Shiur; onClose: () => void }) {
  const { t, L } = useI18n();
  const [theater, setTheater] = useState(false);
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [onClose]);

  return (
    <motion.div
      role="dialog"
      aria-modal="true"
      aria-label={L(shiur.title)}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-3 backdrop-blur-md sm:p-6"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
    >
      <motion.div
        layout
        initial={{ scale: 0.95, y: 20 }}
        animate={{ scale: 1, y: 0 }}
        exit={{ scale: 0.95, y: 20 }}
        transition={{ type: "spring", stiffness: 260, damping: 28 }}
        onClick={(e) => e.stopPropagation()}
        className={`glass-strong w-full overflow-hidden ${theater ? "max-w-[min(96vw,calc(88vh*16/9))]" : "max-w-4xl"}`}
      >
        <div className="relative aspect-video bg-black">
          {isPlaceholder(shiur) ? (
            <div className="absolute inset-0 flex items-center justify-center p-8 text-center text-cream-dim">{t.shiurim.placeholder}</div>
          ) : (
            <iframe
              src={embed(shiur)}
              referrerPolicy="strict-origin-when-cross-origin"
              title={L(shiur.title)}
              className="absolute inset-0 h-full w-full"
              allow="autoplay; fullscreen; picture-in-picture; encrypted-media"
              allowFullScreen
            />
          )}
        </div>
        <div className="flex items-start justify-between gap-4 p-5">
          <div>
            <h2 className="font-serif text-2xl font-semibold">{L(shiur.title)}</h2>
            {!theater && <p className="mt-1 text-sm text-cream-dim">{L(shiur.description)}</p>}
          </div>
          <div className="flex shrink-0 gap-2">
            <button type="button" onClick={() => setTheater((v) => !v)} className="hidden rounded-full border border-white/15 px-3 py-2 text-xs hover:border-gold/50 sm:block">
              {theater ? t.shiurim.exitTheater : t.shiurim.theater}
            </button>
            <button ref={closeRef} type="button" onClick={onClose} aria-label={t.nav.close} className="flex h-9 w-9 items-center justify-center rounded-full border border-white/15 hover:border-gold/50">
              ✕
            </button>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}
