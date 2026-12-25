import { NextResponse } from "next/server";
import { getDonationProductId, getStripe } from "@/lib/server/stripe";
import { clean, isEmail } from "@/lib/server/email";
import { donationLimits, parnasHayom } from "@/data/donations";

const currency = (process.env.NEXT_PUBLIC_DONATION_CURRENCY || "cad").toLowerCase();
const dedicationLabels: Record<string, string> = {
  honor: "In honor of / En l'honneur de",
  memory: "L'ilui Nishmat",
  refuah: "Refuah Shlema",
};

/**
 * Creates the Stripe payment for the donation form.
 *  - one-time → a PaymentIntent (automatic payment methods: cards, Apple Pay, Google Pay, bank debits…)
 *  - monthly  → a Subscription whose first invoice is paid with the Payment Element
 * Returns the client secret that the browser confirms with stripe.confirmPayment().
 */
export async function POST(req: Request) {
  const stripe = getStripe();
  if (!stripe) return NextResponse.json({ error: "Stripe is not configured" }, { status: 503 });

  const body = await req.json().catch(() => null);
  if (!body) return NextResponse.json({ error: "Invalid request" }, { status: 400 });

  let amount = Number(body.amount);
  const monthly = body.frequency === "monthly" && !body.parnas;

  // Parnas Hayom: the amount always comes from the server-side config, never from the browser
  let parnasMeta: Record<string, string> = {};
  if (body.parnas) {
    const option = parnasHayom.options.find((o) => o.id === body.parnas.optionId);
    if (!option) return NextResponse.json({ error: "Unknown sponsorship" }, { status: 400 });
    amount = option.amount;
    parnasMeta = { purpose: "parnas-hayom", parnas_option: option.id, parnas_date: clean(body.parnas.date, 10) };
  }

  if (!Number.isFinite(amount) || amount < donationLimits.min || amount > donationLimits.max)
    return NextResponse.json({ error: `Amount must be between ${donationLimits.min} and ${donationLimits.max}` }, { status: 400 });

  const name = clean(body.donor?.name, 120);
  const email = clean(body.donor?.email, 254);
  const phone = clean(body.donor?.phone, 40);
  const address = clean(body.donor?.address, 400);
  if (!name || !isEmail(email)) return NextResponse.json({ error: "Name and a valid email are required" }, { status: 400 });

  const dedication = body.dedication && dedicationLabels[body.dedication.type]
    ? `${dedicationLabels[body.dedication.type]}: ${clean(body.dedication.name, 120)}`
    : "";

  const metadata: Record<string, string> = {
    donor_name: name,
    donor_phone: phone,
    tax_receipt_requested: body.receipt ? "yes" : "no",
    receipt_address: body.receipt ? address : "",
    dedication,
    locale: body.locale === "en" ? "en" : "fr",
    purpose: "donation",
    ...parnasMeta,
  };
  const cents = Math.round(amount * 100);
  const description = parnasMeta.purpose
    ? `Parnas Hayom (${parnasMeta.parnas_option}) — ${parnasMeta.parnas_date}${dedication ? ` — ${dedication}` : ""}`
    : `Donation${dedication ? ` — ${dedication}` : ""}`;

  try {
    // Re-use the customer if this email has donated before
    const existing = await stripe.customers.list({ email, limit: 1 });
    const customer =
      existing.data[0] ??
      (await stripe.customers.create({ email, name, phone: phone || undefined, preferred_locales: [metadata.locale], metadata: { receipt_address: metadata.receipt_address } }));

    if (!monthly) {
      const pi = await stripe.paymentIntents.create({
        amount: cents,
        currency,
        customer: customer.id,
        receipt_email: email,
        description,
        metadata,
        automatic_payment_methods: { enabled: true },
      });
      return NextResponse.json({ clientSecret: pi.client_secret, type: "payment" });
    }

    const product = await getDonationProductId(stripe);
    const sub = await stripe.subscriptions.create({
      customer: customer.id,
      items: [{ price_data: { currency, product, unit_amount: cents, recurring: { interval: "month" } } }],
      payment_behavior: "default_incomplete",
      payment_settings: { save_default_payment_method: "on_subscription" },
      description: `Monthly ${description}`,
      metadata,
      expand: ["latest_invoice.confirmation_secret"],
    });
    const invoice = sub.latest_invoice;
    const clientSecret = invoice && typeof invoice !== "string" ? invoice.confirmation_secret?.client_secret : null;
    if (!clientSecret) throw new Error("No client secret on the subscription invoice");
    return NextResponse.json({ clientSecret, type: "subscription" });
  } catch (err) {
    console.error("[donate]", err);
    return NextResponse.json({ error: (err as Error).message || "Payment error" }, { status: 500 });
  }
}
