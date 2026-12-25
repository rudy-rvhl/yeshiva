import { NextResponse } from "next/server";
import { clean, isEmail, sendEmail } from "@/lib/server/email";

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  if (!body) return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  if (body.website) return NextResponse.json({ ok: true }); // honeypot: silently drop bots

  const name = clean(body.name, 120);
  const email = clean(body.email, 254);
  const subject = clean(body.subject, 160);
  const message = clean(body.message, 5000);
  if (!name || !isEmail(email) || !message) return NextResponse.json({ error: "Missing fields" }, { status: 400 });

  try {
    const delivered = await sendEmail({
      subject: `[Site web] ${subject || "Nouveau message"} — ${name}`,
      text: `Nom / Name: ${name}\nCourriel / Email: ${email}\nLangue: ${body.locale}\n\n${message}`,
      replyTo: email,
    });
    return NextResponse.json({ ok: true, delivered });
  } catch (err) {
    console.error("[contact]", err);
    return NextResponse.json({ error: "Could not send" }, { status: 502 });
  }
}
