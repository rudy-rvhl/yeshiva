"use client";

import { motion } from "framer-motion";

export function PageHeader({ eyebrow, title, subtitle, hebrew }: { eyebrow?: string; title: string; subtitle?: string; hebrew?: string }) {
  return (
    <motion.header
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.7, ease: [0.2, 0.7, 0.2, 1] }}
      className="mx-auto mb-10 max-w-3xl text-center"
    >
      {eyebrow && <p className="eyebrow mb-3">{eyebrow}</p>}
      {hebrew && <p className="mb-2 font-hebrew text-xl text-gold-light/90" lang="he" dir="rtl">{hebrew}</p>}
      <h1 className="font-serif text-4xl leading-tight font-semibold text-cream sm:text-5xl md:text-6xl">{title}</h1>
      <div aria-hidden className="mx-auto mt-5 flex items-center justify-center gap-3">
        <span className="h-px w-12 bg-gradient-to-r from-transparent to-gold" />
        <span className="h-1.5 w-1.5 rotate-45 bg-gold" />
        <span className="h-px w-12 bg-gradient-to-l from-transparent to-gold" />
      </div>
      {subtitle && <p className="mt-5 text-lg text-cream-dim">{subtitle}</p>}
    </motion.header>
  );
}
