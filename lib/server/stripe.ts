import "server-only";
import Stripe from "stripe";

let client: Stripe | null = null;

export function getStripe(): Stripe | null {
  const key = process.env.STRIPE_SECRET_KEY;
  if (!key || key.endsWith("xxx")) return null;
  client ??= new Stripe(key, { appInfo: { name: "yeshiva-website" } });
  return client;
}

let productId: string | null = process.env.STRIPE_DONATION_PRODUCT_ID || null;

/** Product used for monthly donations (created once if STRIPE_DONATION_PRODUCT_ID is empty) */
export async function getDonationProductId(stripe: Stripe) {
  if (productId) return productId;
  const found = await stripe.products.search({ query: "metadata['purpose']:'monthly-donation' AND active:'true'" }).catch(() => null);
  if (found?.data[0]) return (productId = found.data[0].id);
  const created = await stripe.products.create({ name: "Monthly Donation / Don mensuel", metadata: { purpose: "monthly-donation" } });
  return (productId = created.id);
}
