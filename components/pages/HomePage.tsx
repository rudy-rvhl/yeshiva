"use client";

import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";
import { useI18n } from "@/lib/i18n/I18nProvider";
import { site } from "@/data/site";
import { parnasHayom } from "@/data/donations";
import { NextMinyan } from "@/components/widgets/NextMinyan";
import { ShabbatWidget } from "@/components/widgets/ShabbatWidget";
import { AnnouncementBanner, AnnouncementList } from "@/components/widgets/Announcements";
import { Newsletter } from "@/components/Newsletter";
import { Reveal } from "@/components/ui/Reveal";
import { formatMoney } from "@/lib/format";

const currency = process.env.NEXT_PUBLIC_DONATION_CURRENCY || "cad";

export function HomePage() {
  const { t, L, intl } = useI18n();
  const ry = site.roshYeshiva;

  return (
    <div className="mx-auto max-w-6xl">
      <AnnouncementBanner />

      {/* Hero */}
      <section className="relative py-10 text-center sm:py-16">
        <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 1 }} className="font-hebrew text-2xl text-gold-light sm:text-3xl" lang="he" dir="rtl">
          {site.hebrewName}
        </motion.p>
        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, delay: 0.1, ease: [0.2, 0.7, 0.2, 1] }}
          className="mx-auto mt-4 max-w-4xl font-serif text-5xl leading-[1.05] font-semibold text-cream sm:text-6xl md:text-7xl"
        >
          {t.home.title.split(" ").slice(0, -1).join(" ")} <span className="gold-text animate-shimmer">{t.home.title.split(" ").slice(-1)}</span>
        </motion.h1>
        <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 1, delay: 0.35 }} className="mt-5 text-lg tracking-[0.2em] text-cream-dim uppercase">
          {L(site.name)} · {L(site.tagline)}
        </motion.p>
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 0.5 }} className="mt-9 flex flex-wrap items-center justify-center gap-3">
          <Link href="/donate" className="btn-gold">
            <HeartIcon /> {t.home.donate}
          </Link>
          <Link href="/shiurim" className="btn-ghost">
            <PlayIcon /> {t.home.watch}
          </Link>
        </motion.div>
      </section>

      {/* Welcome + widgets */}
      <section className="mt-6 grid gap-6 lg:grid-cols-[1.6fr_1fr]">
        <Reveal>
          <article className="glass relative h-full overflow-hidden p-8 sm:p-10">
            <span aria-hidden className="pointer-events-none absolute -top-6 left-6 font-serif text-[10rem] leading-none text-gold/15">“</span>
            <p className="eyebrow">{t.home.welcomeTitle}</p>
            <p className="relative mt-5 font-serif text-xl leading-relaxed text-cream sm:text-2xl">{L(ry.welcome)}</p>
            <div className="mt-8 flex items-center gap-4">
              <RoshYeshivaAvatar />
              <div>
                <p className="font-serif text-lg font-semibold text-gold-light">{L(ry.name)}</p>
                <p className="text-sm text-cream-dim">{L(ry.title)}</p>
              </div>
            </div>
          </article>
        </Reveal>
        <div className="grid gap-6">
          <Reveal delay={0.1}><NextMinyan /></Reveal>
          <Reveal delay={0.2}><ShabbatWidget /></Reveal>
        </div>
      </section>

      {/* Parnas Hayom */}
      <Reveal className="mt-6">
        <section className="glass-gold flex flex-col items-start justify-between gap-6 p-8 md:flex-row md:items-center">
          <div className="max-w-2xl">
            <p className="eyebrow">{t.donate.parnasTitle}</p>
            <h2 className="mt-2 font-serif text-3xl font-semibold">{t.donate.parnasSubtitle}</h2>
            <p className="mt-3 flex flex-wrap gap-2 text-sm">
              {parnasHayom.options.map((o) => (
                <span key={o.id} className="rounded-full border border-gold/30 px-3 py-1 text-cream-dim">
                  {L(o.label)} · <span className="text-gold-light">{formatMoney(o.amount, intl, currency)}</span>
                </span>
              ))}
            </p>
          </div>
          <Link href="/donate#parnas-hayom" className="btn-gold shrink-0">{t.donate.parnasChoose} →</Link>
        </section>
      </Reveal>

      {/* Announcements */}
      <section className="mt-16">
        <Reveal>
          <div className="mb-6 flex items-end justify-between">
            <h2 className="font-serif text-3xl font-semibold sm:text-4xl">{t.home.announcements}</h2>
          </div>
        </Reveal>
        <Reveal delay={0.1}><AnnouncementList limit={4} /></Reveal>
      </section>

      <Reveal className="mt-16"><Newsletter /></Reveal>
    </div>
  );
}

function RoshYeshivaAvatar() {
  const { L } = useI18n();
  return (
    <span className="relative flex h-14 w-14 items-center justify-center overflow-hidden rounded-full border border-gold/50 bg-navy-800 font-serif text-xl text-gold-light">
      <span>{L(site.roshYeshiva.name).replace(/^(Rav|Rabbi)\s*\[?/, "").charAt(0) || "ר"}</span>
      <Image
        src={site.roshYeshiva.photo}
        alt=""
        fill
        sizes="56px"
        className="object-cover"
        onError={(e) => ((e.currentTarget as HTMLImageElement).style.display = "none")}
      />
    </span>
  );
}

export function HeartIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4" fill="currentColor" aria-hidden>
      <path d="M12 21s-7.5-4.6-10-9.3C.3 8.3 2.3 4 6.3 4c2.2 0 3.6 1.2 4.4 2.4l1.3 1.8 1.3-1.8C14.1 5.2 15.5 4 17.7 4c4 0 6 4.3 4.3 7.7C19.5 16.4 12 21 12 21Z" />
    </svg>
  );
}
export function PlayIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4" fill="currentColor" aria-hidden>
      <path d="M8 5v14l11-7z" />
    </svg>
  );
}
