"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { loadStripe, type Appearance } from "@stripe/stripe-js";
import { Elements, PaymentElement, useElements, useStripe } from "@stripe/react-stripe-js";
import { useI18n } from "@/lib/i18n/I18nProvider";
import { donationLimits, donationPresets, parnasHayom } from "@/data/donations";
import { formatDate, formatMoney } from "@/lib/format";

const currency = (process.env.NEXT_PUBLIC_DONATION_CURRENCY || "cad").toLowerCase();
const pk = process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY;
const stripePromise = pk && !pk.endsWith("xxx") ? loadStripe(pk) : null;

export type ParnasSelection = { optionId: string; amount: number; date: string };
type Frequency = "once" | "monthly";
type DedicationType = "none" | "honor" | "memory" | "refuah";

const appearance: Appearance = {
  theme: "night",
  variables: {
    colorPrimary: "#d4af37",
    colorBackground: "#0a1428",
    colorText: "#f5efe0",
    colorTextSecondary: "#d9d1bf",
    colorDanger: "#fca5a5",
    borderRadius: "12px",
    fontFamily: "Inter, system-ui, sans-serif",
  },
  rules: {
    ".Input": { border: "1px solid rgba(255,255,255,0.15)", backgroundColor: "rgba(5,10,22,0.5)" },
    ".Input:focus": { border: "1px solid rgba(212,175,55,0.7)", boxShadow: "0 0 0 3px rgba(212,175,55,0.2)" },
    ".Tab": { border: "1px solid rgba(255,255,255,0.12)", backgroundColor: "rgba(5,10,22,0.5)" },
    ".Tab--selected": { borderColor: "#d4af37" },
  },
};

export function DonationForm({ parnas, onClearParnas }: { parnas: ParnasSelection | null; onClearParnas: () => void }) {
  const { locale } = useI18n();
  const [frequency, setFrequency] = useState<Frequency>("once");
  const [preset, setPreset] = useState<number | "custom">(donationPresets[1]);
  const [custom, setCustom] = useState("");

  const amount = parnas ? parnas.amount : preset === "custom" ? Number(custom.replace(",", ".")) || 0 : preset;
  const effectiveFrequency: Frequency = parnas ? "once" : frequency;
  const cents = Math.round(Math.max(amount, donationLimits.min) * 100);

  const options = useMemo(
    () => ({
      mode: effectiveFrequency === "monthly" ? ("subscription" as const) : ("payment" as const),
      amount: cents,
      currency,
      appearance,
      locale: locale as "fr" | "en",
    }),
    [effectiveFrequency, cents, locale]
  );

  const fields = (
    <FormBody
      frequency={effectiveFrequency}
      setFrequency={setFrequency}
      preset={preset}
      setPreset={setPreset}
      custom={custom}
      setCustom={setCustom}
      amount={amount}
      parnas={parnas}
      onClearParnas={onClearParnas}
    />
  );

  if (!stripePromise) return fields;
  return (
    // remount Elements when the language changes so Stripe's own labels follow
    <Elements key={locale} stripe={stripePromise} options={options}>
      {fields}
    </Elements>
  );
}

type BodyProps = {
  frequency: Frequency;
  setFrequency: (f: Frequency) => void;
  preset: number | "custom";
  setPreset: (p: number | "custom") => void;
  custom: string;
  setCustom: (s: string) => void;
  amount: number;
  parnas: ParnasSelection | null;
  onClearParnas: () => void;
};

function FormBody(p: BodyProps) {
  const { t, L, intl, locale } = useI18n();
  const router = useRouter();
  const stripe = stripePromise ? useStripeSafe() : null;
  const elements = stripePromise ? useElementsSafe() : null;

  const [dedication, setDedication] = useState<DedicationType>("none");
  const [dedicationName, setDedicationName] = useState("");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [receipt, setReceipt] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const parnasOption = p.parnas ? parnasHayom.options.find((o) => o.id === p.parnas!.optionId) : null;
  const tooLow = p.amount < donationLimits.min;
  const money = (n: number) => formatMoney(n, intl, currency);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (tooLow) return setError(`${t.donate.minError} ${money(donationLimits.min)}`);
    if (!stripe || !elements) return setError(t.donate.notConfigured);

    setBusy(true);
    try {
      const { error: submitError } = await elements.submit();
      if (submitError) throw new Error(submitError.message);

      const res = await fetch("/api/donate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          amount: p.amount,
          frequency: p.frequency,
          locale,
          donor: { name, email, phone, address },
          receipt,
          dedication: dedication === "none" ? null : { type: dedication, name: dedicationName },
          parnas: p.parnas,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || t.common.error);

      const returnUrl = `${window.location.origin}/donate/thank-you`;
      const { error: confirmError, paymentIntent } = await stripe.confirmPayment({
        elements,
        clientSecret: data.clientSecret,
        confirmParams: {
          return_url: returnUrl,
          receipt_email: email || undefined,
          payment_method_data: { billing_details: { name, email, phone: phone || undefined } },
        },
        redirect: "if_required",
      });
      if (confirmError) throw new Error(confirmError.message);
      router.push(`/donate/thank-you?redirect_status=${paymentIntent?.status === "succeeded" ? "succeeded" : paymentIntent?.status ?? "processing"}`);
    } catch (err) {
      setError((err as Error).message || t.common.error);
      setBusy(false);
    }
  }

  return (
    <form id="donation-form" onSubmit={submit} className="glass scroll-mt-28 space-y-8 p-6 sm:p-8">
      {/* Frequency */}
      {!p.parnas && (
        <div role="radiogroup" aria-label={t.donate.amount} className="grid grid-cols-2 gap-1 rounded-full border border-white/10 bg-navy-950/50 p-1">
          {(["once", "monthly"] as const).map((f) => (
            <button
              key={f}
              type="button"
              role="radio"
              aria-checked={p.frequency === f}
              onClick={() => p.setFrequency(f)}
              className={`rounded-full py-2.5 text-sm font-semibold transition ${p.frequency === f ? "bg-gold text-navy-950" : "text-cream/70 hover:text-cream"}`}
            >
              {f === "once" ? t.donate.oneTime : t.donate.monthly}
            </button>
          ))}
        </div>
      )}

      {/* Amount */}
      {p.parnas && parnasOption ? (
        <div className="flex items-center justify-between gap-4 rounded-2xl border border-gold/40 bg-gold/10 p-4">
          <div>
            <p className="text-xs tracking-widest text-gold uppercase">{t.donate.parnasSelected}</p>
            <p className="font-serif text-xl">{L(parnasOption.label)}</p>
            <p className="text-sm text-cream-dim">{p.parnas.date && formatDate(p.parnas.date, intl, { year: "numeric" })}</p>
          </div>
          <div className="text-right">
            <p className="font-serif text-3xl font-semibold text-gold-light">{money(p.parnas.amount)}</p>
            <button type="button" onClick={p.onClearParnas} className="text-xs text-cream/60 underline hover:text-cream">✕</button>
          </div>
        </div>
      ) : (
        <fieldset>
          <legend className="label">{t.donate.amount}</legend>
          <div className="grid grid-cols-3 gap-2 sm:grid-cols-6">
            {donationPresets.map((a) => (
              <button
                key={a}
                type="button"
                aria-pressed={p.preset === a}
                onClick={() => p.setPreset(a)}
                className={`rounded-2xl border py-3 font-serif text-xl font-semibold transition ${
                  p.preset === a ? "border-gold bg-gold text-navy-950 shadow-[0_0_24px_-6px_rgba(212,175,55,0.8)]" : "border-white/15 bg-navy-950/40 text-cream hover:border-gold/50"
                }`}
              >
                {money(a)}
              </button>
            ))}
            <button
              type="button"
              aria-pressed={p.preset === "custom"}
              onClick={() => p.setPreset("custom")}
              className={`rounded-2xl border py-3 text-sm font-semibold transition ${
                p.preset === "custom" ? "border-gold bg-gold text-navy-950" : "border-white/15 bg-navy-950/40 text-cream hover:border-gold/50"
              }`}
            >
              {t.donate.custom}
            </button>
          </div>
          {p.preset === "custom" && (
            <div className="relative mt-3">
              <span className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-cream/60">$</span>
              <input
                type="number"
                inputMode="decimal"
                min={donationLimits.min}
                max={donationLimits.max}
                step="1"
                autoFocus
                value={p.custom}
                onChange={(e) => p.setCustom(e.target.value)}
                className="field pl-8 font-serif text-2xl"
                aria-label={t.donate.custom}
                placeholder="500"
              />
            </div>
          )}
          <p className="mt-2 text-xs text-cream/50">חי · Chai × {[1, 2, 4, 10, 20].join(" · ")}</p>
        </fieldset>
      )}

      {/* Dedication */}
      <fieldset>
        <legend className="label">{t.donate.dedication}</legend>
        <div className="flex flex-wrap gap-2">
          {(["none", "honor", "memory", "refuah"] as const).map((d) => (
            <button
              key={d}
              type="button"
              aria-pressed={dedication === d}
              onClick={() => setDedication(d)}
              className={`rounded-full border px-4 py-2 text-sm transition ${dedication === d ? "border-gold bg-gold/20 text-gold-light" : "border-white/15 text-cream/80 hover:border-gold/50"}`}
            >
              {{ none: t.donate.dedicationNone, honor: t.donate.dedicationHonor, memory: t.donate.dedicationMemory, refuah: t.donate.dedicationRefuah }[d]}
            </button>
          ))}
        </div>
        {dedication !== "none" && (
          <div className="mt-3">
            <label className="label" htmlFor="ded-name">{t.donate.dedicationName}</label>
            <input id="ded-name" className="field" required value={dedicationName} onChange={(e) => setDedicationName(e.target.value)} placeholder={t.donate.dedicationNamePh} maxLength={120} />
          </div>
        )}
      </fieldset>

      {/* Donor */}
      <fieldset className="grid gap-4 sm:grid-cols-2">
        <legend className="label sm:col-span-2">{t.donate.yourDetails}</legend>
        <div>
          <label className="label" htmlFor="d-name">{t.donate.name}</label>
          <input id="d-name" className="field" required autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} maxLength={120} />
        </div>
        <div>
          <label className="label" htmlFor="d-email">{t.donate.email}</label>
          <input id="d-email" type="email" className="field" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} />
        </div>
        <div className="sm:col-span-2">
          <label className="label" htmlFor="d-phone">{t.donate.phone} <span className="text-cream/40">({t.common.optional})</span></label>
          <input id="d-phone" type="tel" className="field" autoComplete="tel" value={phone} onChange={(e) => setPhone(e.target.value)} />
        </div>
        <label className="flex items-start gap-3 rounded-2xl border border-white/10 bg-navy-950/40 p-4 sm:col-span-2">
          <input type="checkbox" checked={receipt} onChange={(e) => setReceipt(e.target.checked)} className="mt-1 h-4 w-4 accent-[#d4af37]" />
          <span className="text-sm text-cream">{t.donate.receipt}</span>
        </label>
        {receipt && (
          <div className="sm:col-span-2">
            <label className="label" htmlFor="d-address">{t.donate.address}</label>
            <textarea id="d-address" className="field min-h-20" required autoComplete="street-address" value={address} onChange={(e) => setAddress(e.target.value)} maxLength={400} />
            <p className="mt-1 text-xs text-cream/50">{t.donate.addressHelp}</p>
          </div>
        )}
      </fieldset>

      {/* Payment */}
      <div>
        <p className="label">{t.donate.payment}</p>
        {stripePromise ? (
          <PaymentElement options={{ layout: { type: "tabs" }, defaultValues: { billingDetails: { name, email } } }} />
        ) : (
          <p className="rounded-2xl border border-gold/30 bg-gold/10 p-4 text-sm text-gold-light">{t.donate.notConfigured}</p>
        )}
      </div>

      {/* Summary + submit */}
      <div className="flex flex-col gap-4 border-t border-white/10 pt-6 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-xs tracking-widest text-cream/50 uppercase">{t.donate.total}</p>
          <p className="font-serif text-3xl font-semibold text-gold-light">
            {money(p.amount || 0)}
            {p.frequency === "monthly" && <span className="ml-1 text-base text-cream-dim">{t.donate.perMonth}</span>}
          </p>
        </div>
        <button type="submit" className="btn-gold px-10 py-4 text-lg" disabled={busy || !stripePromise || tooLow}>
          {busy ? t.donate.processing : `${t.donate.submit} ${p.amount ? money(p.amount) : ""}`}
        </button>
      </div>
      {error && <p role="alert" className="rounded-xl border border-red-400/30 bg-red-500/10 p-3 text-sm text-red-200">{error}</p>}
    </form>
  );
}

// These hooks are only called when <Elements> is mounted (stripePromise is a module constant, so the
// call order never changes between renders).
function useStripeSafe() {
  return useStripe();
}
function useElementsSafe() {
  return useElements();
}
