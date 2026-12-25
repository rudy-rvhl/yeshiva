"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { useI18n } from "@/lib/i18n/I18nProvider";

export function ThankYou({ status }: { status: string }) {
  const { t } = useI18n();
  const ok = status === "succeeded";
  const failed = status === "failed" || status === "requires_payment_method" || status === "canceled";
  return (
    <div className="mx-auto max-w-2xl py-10">
      <motion.div initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.6 }} className="glass-gold p-10 text-center">
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: "spring", stiffness: 200, damping: 14, delay: 0.2 }}
          className={`mx-auto flex h-20 w-20 items-center justify-center rounded-full ${failed ? "bg-red-500/20 text-red-200" : "bg-gold text-navy-950"} shadow-[0_0_60px_rgba(212,175,55,0.6)]`}
        >
          {failed ? "✕" : <svg viewBox="0 0 24 24" className="h-10 w-10" fill="none" stroke="currentColor" strokeWidth="3" aria-hidden><path d="m5 12 5 5L20 7" /></svg>}
        </motion.div>
        <h1 className="mt-6 font-serif text-4xl font-semibold">{failed ? t.common.error : t.donate.thankYouTitle}</h1>
        <p className="mt-4 text-lg text-cream-dim">{failed ? t.donate.thankYouFailed : ok ? t.donate.thankYouBody : t.donate.thankYouPending}</p>
        {!failed && <p className="mt-6 font-hebrew text-2xl text-gold-light" lang="he" dir="rtl">תזכו למצוות</p>}
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link href="/" className="btn-ghost">{t.donate.backHome}</Link>
          {failed && <Link href="/donate" className="btn-gold">{t.donate.tryAgain}</Link>}
        </div>
      </motion.div>
    </div>
  );
}
