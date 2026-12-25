import { NextResponse } from "next/server";
import type Stripe from "stripe";
import { getStripe } from "@/lib/server/stripe";
import { sendEmail } from "@/lib/server/email";

/**
 * Optional Stripe webhook: notifies the Yeshiva office by email when a donation succeeds,
 * including dedication and tax-receipt details.
 * Dashboard → Developers → Webhooks → endpoint: https://YOUR-SITE/api/stripe/webhook
 * Events: payment_intent.succeeded, invoice.paid
 */
export async function POST(req: Request) {
  const stripe = getStripe();
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!stripe || !secret || secret.endsWith("xxx")) return NextResponse.json({ error: "Not configured" }, { status: 503 });

  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(await req.text(), req.headers.get("stripe-signature") ?? "", secret);
  } catch (err) {
    return NextResponse.json({ error: `Bad signature: ${(err as Error).message}` }, { status: 400 });
  }

  try {
    if (event.type === "payment_intent.succeeded") {
      const pi = event.data.object;
      const m = pi.metadata ?? {};
      if (!m.donor_name) return NextResponse.json({ received: true }); // subscription invoices are handled below
      await notify(`${(pi.amount_received / 100).toFixed(2)} ${pi.currency.toUpperCase()}`, pi.receipt_email, m, pi.id);
    } else if (event.type === "invoice.paid") {
      const inv = event.data.object;
      const details = inv.parent?.subscription_details;
      await notify(`${(inv.amount_paid / 100).toFixed(2)} ${inv.currency.toUpperCase()} (monthly)`, inv.customer_email, details?.metadata ?? {}, inv.id ?? "");
    }
  } catch (err) {
    console.error("[stripe webhook]", err);
  }
  return NextResponse.json({ received: true });
}

async function notify(amount: string, email: string | null | undefined, m: Record<string, string>, id: string) {
  await sendEmail({
    subject: `Nouveau don / New donation: ${amount}${m.purpose === "parnas-hayom" ? " — Parnas Hayom" : ""}`,
    text: [
      `Montant / Amount: ${amount}`,
      `Donateur / Donor: ${m.donor_name ?? ""} <${email ?? ""}> ${m.donor_phone ?? ""}`,
      m.dedication && `Dédicace / Dedication: ${m.dedication}`,
      m.purpose === "parnas-hayom" && `Parnas Hayom: ${m.parnas_option} — ${m.parnas_date}`,
      `Reçu fiscal / Tax receipt: ${m.tax_receipt_requested}`,
      m.receipt_address && `Adresse / Address: ${m.receipt_address}`,
      `Stripe: ${id}`,
    ]
      .filter(Boolean)
      .join("\n"),
  });
}
