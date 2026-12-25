"use client";

import { useState } from "react";
import { useI18n } from "@/lib/i18n/I18nProvider";
import { site } from "@/data/site";

export function Newsletter({ compact = false }: { compact?: boolean }) {
  const { t, locale } = useI18n();
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "sending" | "ok" | "error">("idle");

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setStatus("sending");
    try {
      const res = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, locale, website: "" }),
      });
      setStatus(res.ok ? "ok" : "error");
    } catch {
      setStatus("error");
    }
  }

  return (
    <section className={`glass-gold relative overflow-hidden ${compact ? "p-6" : "p-8 sm:p-10"}`}>
      <div aria-hidden className="pointer-events-none absolute -top-20 -right-20 h-60 w-60 rounded-full bg-gold/15 blur-3xl" />
      <div className={`relative grid gap-6 ${compact ? "" : "md:grid-cols-[1.2fr_1fr] md:items-center"}`}>
        <div>
          <h2 className="font-serif text-3xl font-semibold text-cream">{t.newsletter.title}</h2>
          <p className="mt-2 text-cream-dim">{t.newsletter.body}</p>
          <a
            href={site.whatsappGroupUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-5 inline-flex items-center gap-2 rounded-full bg-[#25D366] px-5 py-2.5 font-semibold text-[#06290f] transition hover:brightness-110"
          >
            <WhatsAppIcon /> {t.newsletter.whatsapp}
          </a>
        </div>
        {status === "ok" ? (
          <p role="status" className="rounded-2xl border border-gold/30 bg-gold/10 p-4 text-gold-light">{t.newsletter.success}</p>
        ) : (
          <form onSubmit={submit} className="flex flex-col gap-3 sm:flex-row md:flex-col lg:flex-row">
            <label className="sr-only" htmlFor={`nl-email-${compact ? "c" : "f"}`}>{t.newsletter.emailPh}</label>
            <input
              id={`nl-email-${compact ? "c" : "f"}`}
              type="email"
              required
              autoComplete="email"
              placeholder={t.newsletter.emailPh}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="field flex-1"
            />
            <button type="submit" className="btn-gold whitespace-nowrap" disabled={status === "sending"}>
              {status === "sending" ? t.common.loading : t.newsletter.subscribe}
            </button>
            {status === "error" && <p role="alert" className="text-sm text-red-300">{t.common.error}</p>}
          </form>
        )}
      </div>
    </section>
  );
}

export function WhatsAppIcon({ className = "h-5 w-5" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden>
      <path d="M17.47 14.38c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.17-.17.2-.35.22-.65.07-.3-.15-1.26-.46-2.4-1.48-.89-.79-1.49-1.77-1.66-2.07-.17-.3-.02-.46.13-.61.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.08-.15-.67-1.62-.92-2.22-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.8.37-.27.3-1.04 1.02-1.04 2.48s1.07 2.88 1.21 3.08c.15.2 2.1 3.2 5.08 4.49.71.31 1.26.49 1.7.63.71.22 1.36.19 1.87.12.57-.09 1.76-.72 2.01-1.41.25-.7.25-1.29.17-1.41-.07-.12-.27-.2-.57-.35M12.05 21.5h-.01a9.4 9.4 0 0 1-4.8-1.31l-.34-.2-3.57.93.95-3.48-.22-.36a9.4 9.4 0 0 1-1.44-5.02c0-5.2 4.24-9.43 9.44-9.43 2.52 0 4.89.98 6.67 2.77a9.37 9.37 0 0 1 2.76 6.67c0 5.2-4.23 9.43-9.44 9.43m8.03-17.46A11.27 11.27 0 0 0 12.05.72C5.79.72.7 5.8.7 12.07c0 2 .52 3.95 1.52 5.67L.6 23.6l6-1.57a11.33 11.33 0 0 0 5.43 1.38h.01c6.25 0 11.34-5.09 11.35-11.35 0-3.03-1.18-5.88-3.32-8.02" />
    </svg>
  );
}
