"use client";

import { useState } from "react";
import { useI18n } from "@/lib/i18n/I18nProvider";
import { site } from "@/data/site";
import { parnasHayom } from "@/data/donations";
import { formatMoney } from "@/lib/format";
import { PageHeader } from "@/components/ui/PageHeader";
import { Reveal } from "@/components/ui/Reveal";
import { DonationForm, type ParnasSelection } from "@/components/donate/DonationForm";

const currency = process.env.NEXT_PUBLIC_DONATION_CURRENCY || "cad";

export function DonatePage() {
  const { t, L, intl } = useI18n();
  const [parnas, setParnas] = useState<ParnasSelection | null>(null);
  const [date, setDate] = useState("");

  function choose(optionId: string, amount: number) {
    const d = date || new Date(Date.now() + 86400000).toISOString().slice(0, 10);
    setDate(d);
    setParnas({ optionId, amount, date: d });
    document.getElementById("donation-form")?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  return (
    <div className="mx-auto max-w-6xl">
      <PageHeader eyebrow={t.nav.donate} title={t.donate.title} subtitle={t.donate.subtitle} hebrew="צדקה תציל ממות" />

      <div className="grid items-start gap-6 lg:grid-cols-[1.5fr_1fr]">
        <Reveal>
          <DonationForm parnas={parnas} onClearParnas={() => setParnas(null)} />
        </Reveal>

        <div className="grid gap-6 lg:sticky lg:top-28">
          <Reveal delay={0.1}>
            <section id="parnas-hayom" className="glass-gold scroll-mt-28 p-6">
              <p className="eyebrow">{t.donate.parnasTitle}</p>
              <p className="mt-1 font-hebrew text-lg text-gold-light/80" lang="he" dir="rtl">פרנס היום</p>
              <p className="mt-3 text-sm text-cream-dim">{t.donate.parnasSubtitle}</p>
              <label className="label mt-5" htmlFor="parnas-date">{t.donate.parnasDate}</label>
              <input
                id="parnas-date"
                type="date"
                className="field"
                value={date}
                min={new Date().toISOString().slice(0, 10)}
                onChange={(e) => {
                  setDate(e.target.value);
                  if (parnas) setParnas({ ...parnas, date: e.target.value });
                }}
              />
              <ul className="mt-4 grid gap-2">
                {parnasHayom.options.map((o) => {
                  const selected = parnas?.optionId === o.id;
                  return (
                    <li key={o.id}>
                      <button
                        type="button"
                        onClick={() => choose(o.id, o.amount)}
                        aria-pressed={selected}
                        className={`flex w-full items-center justify-between rounded-2xl border px-4 py-3 text-left transition ${
                          selected ? "border-gold bg-gold/15" : "border-white/10 bg-navy-950/40 hover:border-gold/50"
                        }`}
                      >
                        <span className="font-medium">{L(o.label)}</span>
                        <span className="font-serif text-xl font-semibold text-gold-light">{formatMoney(o.amount, intl, currency)}</span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </section>
          </Reveal>
          <Reveal delay={0.15}>
            <section className="glass p-6 text-sm text-cream-dim">
              <p className="flex items-center gap-2 text-cream">
                <svg viewBox="0 0 24 24" className="h-4 w-4 text-gold" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden><rect x="4" y="11" width="16" height="10" rx="2" /><path d="M8 11V7a4 4 0 0 1 8 0v4" /></svg>
                {t.donate.secure}
              </p>
              <p className="mt-3">{t.donate.charity} · <span className="text-cream">{site.charityNumber}</span></p>
            </section>
          </Reveal>
        </div>
      </div>
    </div>
  );
}
