"use client";

import dynamic from "next/dynamic";
import { useState } from "react";
import { useI18n } from "@/lib/i18n/I18nProvider";
import { site } from "@/data/site";
import { PageHeader } from "@/components/ui/PageHeader";
import { Reveal } from "@/components/ui/Reveal";
import { Newsletter } from "@/components/Newsletter";

const YeshivaMap = dynamic(() => import("@/components/YeshivaMap"), {
  ssr: false,
  loading: () => <div className="h-full min-h-80 animate-pulse rounded-3xl bg-white/5" />,
});

export function AboutPage() {
  const { t, L } = useI18n();
  const c = site.contact;
  const fullAddress = `${c.addressLine1}, ${c.city}, ${c.province} ${c.postalCode}`;

  return (
    <div className="mx-auto max-w-6xl">
      <PageHeader eyebrow={t.nav.about} title={t.about.title} hebrew={site.hebrewName} />

      <div className="grid gap-6 md:grid-cols-2">
        <Reveal>
          <section className="glass-gold h-full p-8">
            <p className="eyebrow">{t.about.mission}</p>
            <p className="mt-4 font-serif text-2xl leading-relaxed">{L(site.mission)}</p>
            <div className="mt-6 flex flex-wrap gap-2 text-sm">
              <span className="rounded-full border border-gold/50 px-3 py-1 text-gold-light">{L(site.nusach)}</span>
            </div>
            <p className="mt-3 text-sm text-cream-dim">{L(site.community)}</p>
          </section>
        </Reveal>
        <Reveal delay={0.1}>
          <section className="glass h-full p-8">
            <p className="eyebrow">{t.about.history}</p>
            <p className="mt-4 leading-relaxed text-cream-dim">{L(site.history)}</p>
          </section>
        </Reveal>
      </div>

      <section className="mt-12">
        <Reveal><h2 className="mb-6 font-serif text-3xl font-semibold sm:text-4xl">{t.about.leadership}</h2></Reveal>
        <div className="grid gap-6 lg:grid-cols-2">
          {[
            { name: site.roshYeshiva.name, role: site.roshYeshiva.title, bio: site.roshYeshiva.bio },
            ...site.leadership.map((p) => ({ name: p.name, role: p.role, bio: p.bio })),
          ].map((p, i) => (
            <Reveal key={i} delay={0.05 * i}>
              <article className="glass flex h-full flex-col gap-5 p-8 sm:flex-row">
                <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-full border-2 border-gold/50 bg-navy-800 font-hebrew text-3xl text-gold-light">ר</div>
                <div>
                  <p className="font-serif text-2xl font-semibold text-gold-light">{L(p.name)}</p>
                  <p className="text-xs tracking-widest text-cream/60 uppercase">{L(p.role)}</p>
                  <p className="mt-4 leading-relaxed text-cream-dim">{L(p.bio)}</p>
                </div>
              </article>
            </Reveal>
          ))}
        </div>
      </section>

      <section id="contact" className="mt-12 scroll-mt-28">
        <Reveal><h2 className="mb-6 font-serif text-3xl font-semibold sm:text-4xl">{t.about.contact}</h2></Reveal>
        <div className="grid gap-6 lg:grid-cols-[1fr_1.3fr]">
          <Reveal>
            <div className="grid h-full gap-6">
              <address className="glass space-y-4 p-6 not-italic">
                <Info label={t.about.address}>{fullAddress}</Info>
                <Info label={t.about.phone}><a href={c.phoneHref} className="hover:text-gold-light">{c.phone}</a></Info>
                <Info label={t.about.email}><a href={`mailto:${c.email}`} className="hover:text-gold-light">{c.email}</a></Info>
                <a
                  className="btn-ghost w-full"
                  target="_blank"
                  rel="noopener noreferrer"
                  href={`https://www.google.com/maps/dir/?api=1&destination=${c.coordinates.lat},${c.coordinates.lng}`}
                >
                  {t.about.directions} ↗
                </a>
              </address>
              <div className="glass min-h-80 overflow-hidden p-0"><YeshivaMap /></div>
            </div>
          </Reveal>
          <Reveal delay={0.1}><ContactForm /></Reveal>
        </div>
      </section>

      <Reveal className="mt-12"><Newsletter /></Reveal>
    </div>
  );
}

function Info({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <p className="text-xs tracking-widest text-gold uppercase">{label}</p>
      <p className="mt-1 text-cream">{children}</p>
    </div>
  );
}

function ContactForm() {
  const { t, locale } = useI18n();
  const f = t.about.form;
  const [state, setState] = useState<"idle" | "sending" | "ok" | "error">("idle");

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setState("sending");
    const body = Object.fromEntries(new FormData(e.currentTarget));
    try {
      const res = await fetch("/api/contact", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...body, locale }) });
      setState(res.ok ? "ok" : "error");
    } catch {
      setState("error");
    }
  }

  if (state === "ok") return <div role="status" className="glass-gold flex h-full items-center p-8 text-lg text-gold-light">{f.success}</div>;

  return (
    <form onSubmit={submit} className="glass grid h-full gap-4 p-6 sm:p-8">
      <h3 className="font-serif text-2xl font-semibold">{f.title}</h3>
      {/* honeypot */}
      <input type="text" name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden />
      <div className="grid gap-4 sm:grid-cols-2">
        <div><label className="label" htmlFor="c-name">{f.name}</label><input id="c-name" name="name" required className="field" autoComplete="name" maxLength={120} /></div>
        <div><label className="label" htmlFor="c-email">{f.email}</label><input id="c-email" name="email" type="email" required className="field" autoComplete="email" /></div>
      </div>
      <div><label className="label" htmlFor="c-subject">{f.subject}</label><input id="c-subject" name="subject" className="field" maxLength={160} /></div>
      <div><label className="label" htmlFor="c-message">{f.message}</label><textarea id="c-message" name="message" required className="field min-h-40" maxLength={5000} /></div>
      <button type="submit" className="btn-gold justify-self-start" disabled={state === "sending"}>{state === "sending" ? f.sending : f.send}</button>
      {state === "error" && <p role="alert" className="text-sm text-red-300">{t.common.error}</p>}
    </form>
  );
}
