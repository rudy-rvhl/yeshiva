import { NextResponse } from "next/server";
import { clean, isEmail, sendEmail } from "@/lib/server/email";

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  if (!body || body.website) return NextResponse.json({ ok: true });
  const email = clean(body.email, 254);
  if (!isEmail(email)) return NextResponse.json({ error: "Invalid email" }, { status: 400 });

  try {
    const key = process.env.RESEND_API_KEY;
    const audience = process.env.RESEND_AUDIENCE_ID;
    if (key && audience) {
      const res = await fetch(`https://api.resend.com/audiences/${audience}/contacts`, {
        method: "POST",
        headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
        body: JSON.stringify({ email, unsubscribed: false }),
      });
      if (!res.ok && res.status !== 409) throw new Error(`Resend ${res.status}`);
    } else {
      await sendEmail({ subject: "Nouvel abonné au feuillet / New newsletter subscriber", text: `${email} (${body.locale ?? "fr"})` });
    }
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("[newsletter]", err);
    return NextResponse.json({ error: "Could not subscribe" }, { status: 502 });
  }
}
