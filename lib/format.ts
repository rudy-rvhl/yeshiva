export function formatTime(iso: string | Date, intl: string, tz?: string) {
  const d = typeof iso === "string" ? new Date(iso) : iso;
  return new Intl.DateTimeFormat(intl, { hour: "numeric", minute: "2-digit", timeZone: tz }).format(d);
}

export function formatDate(iso: string | Date, intl: string, opts: Intl.DateTimeFormatOptions = {}, tz?: string) {
  // plain YYYY-MM-DD dates are calendar dates: render them at noon UTC to avoid TZ shifts
  const d = typeof iso === "string" ? new Date(/^\d{4}-\d{2}-\d{2}$/.test(iso) ? `${iso}T12:00:00Z` : iso) : iso;
  return new Intl.DateTimeFormat(intl, { weekday: "long", day: "numeric", month: "long", timeZone: tz ?? (typeof iso === "string" && /^\d{4}-\d{2}-\d{2}$/.test(iso) ? "UTC" : undefined), ...opts }).format(d);
}

export function formatMoney(amount: number, intl: string, currency: string) {
  return new Intl.NumberFormat(intl, { style: "currency", currency: currency.toUpperCase(), maximumFractionDigits: amount % 1 ? 2 : 0 }).format(amount);
}

/** "20:00" → "20 h 00" (fr-CA) / "8:00 p.m." (en-CA) */
export function formatClock(hhmm: string, intl: string) {
  const [h, m] = hhmm.split(":").map(Number);
  return new Intl.DateTimeFormat(intl, { hour: "numeric", minute: "2-digit", timeZone: "UTC" }).format(new Date(Date.UTC(2000, 0, 1, h, m)));
}
