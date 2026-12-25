import "server-only";

/** Sends an email with Resend (https://resend.com). Returns false if email is not configured. */
export async function sendEmail(opts: { subject: string; text: string; replyTo?: string; to?: string }) {
  const key = process.env.RESEND_API_KEY;
  const from = process.env.EMAIL_FROM;
  const to = opts.to || process.env.CONTACT_TO_EMAIL;
  if (!key || !from || !to) {
    console.info("[email] not configured — message:\n", opts.subject, "\n", opts.text);
    return false;
  }
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({ from, to: [to], subject: opts.subject, text: opts.text, reply_to: opts.replyTo }),
  });
  if (!res.ok) throw new Error(`Resend ${res.status}: ${await res.text()}`);
  return true;
}

export const isEmail = (v: unknown): v is string => typeof v === "string" && v.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
export const clean = (v: unknown, max = 500) => (typeof v === "string" ? v.trim().slice(0, max) : "");
