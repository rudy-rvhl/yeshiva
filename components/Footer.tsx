"use client";

import Link from "next/link";
import Image from "next/image";
import { useI18n } from "@/lib/i18n/I18nProvider";
import { useExperience } from "./ExperienceProvider";
import { LanguageSwitcher } from "./LanguageSwitcher";
import { site } from "@/data/site";
import { intro } from "@/data/intro";

export function Footer() {
  const { t, L } = useI18n();
  const { videoPlaying, setVideoPlaying, replayIntro } = useExperience();
  const year = new Date().getFullYear();
  const c = site.contact;

  return (
    <footer className="px-4 pb-6 sm:px-6 lg:px-8">
      <div className="glass mx-auto max-w-6xl p-8">
        <div className="grid gap-8 md:grid-cols-[1.4fr_1fr_1fr]">
          <div className="flex items-start gap-4">
            <Image src={intro.logo} alt={L(site.name)} width={96} height={77} className="h-16 w-auto" />
            <div>
              <p className="font-serif text-xl font-semibold">{L(site.name)}</p>
              <p className="font-hebrew text-gold-light" lang="he" dir="rtl">{site.hebrewName}</p>
              <p className="mt-1 text-sm text-cream-dim">{L(site.tagline)}</p>
            </div>
          </div>
          <address className="space-y-1 text-sm text-cream-dim not-italic">
            <p>{c.addressLine1}</p>
            <p>{c.city}, {c.province} {c.postalCode}</p>
            <p>
              <a className="hover:text-gold-light" href={site.whatsappGroupUrl} target="_blank" rel="noopener noreferrer">
                WhatsApp ↗
              </a>
            </p>
          </address>
          <nav className="grid grid-cols-2 gap-2 text-sm" aria-label="Footer">
            <Link className="text-cream-dim hover:text-gold-light" href="/minyanim">{t.nav.minyanim}</Link>
            <Link className="text-cream-dim hover:text-gold-light" href="/shabbat">{t.nav.shabbat}</Link>
            <Link className="text-cream-dim hover:text-gold-light" href="/shiurim">{t.nav.shiurim}</Link>
            <Link className="text-cream-dim hover:text-gold-light" href="/donate">{t.nav.donate}</Link>
            <Link className="text-cream-dim hover:text-gold-light" href="/about">{t.nav.about}</Link>
          </nav>
        </div>

        <div className="mt-8 flex flex-col items-center justify-between gap-4 border-t border-white/10 pt-6 text-xs text-cream/60 sm:flex-row">
          <p>© {year} {L(site.name)}. {t.footer.rights}</p>
          <div className="flex flex-wrap items-center justify-center gap-2">
            <button
              type="button"
              onClick={() => setVideoPlaying(!videoPlaying)}
              className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-3 py-1.5 hover:border-gold/50 hover:text-cream"
              aria-pressed={!videoPlaying}
            >
              {videoPlaying ? (
                <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="currentColor" aria-hidden><path d="M6 5h4v14H6zm8 0h4v14h-4z" /></svg>
              ) : (
                <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="currentColor" aria-hidden><path d="M8 5v14l11-7z" /></svg>
              )}
              {videoPlaying ? t.footer.pauseVideo : t.footer.playVideo}
            </button>
            <button
              type="button"
              onClick={replayIntro}
              className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-3 py-1.5 hover:border-gold/50 hover:text-cream"
            >
              <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden><path d="M3 12a9 9 0 1 0 3-6.7M3 4v5h5" /></svg>
              {t.footer.replay}
            </button>
            <LanguageSwitcher />
          </div>
        </div>
      </div>
    </footer>
  );
}
