# Yeshiva Beit Yossef Meir — בית יוסף מאיר

Bilingual (French / English) website for the Yeshiva, built with **Next.js (App Router)**, **TypeScript**, **Tailwind CSS v4** and **Framer Motion**.

- Opening cinematic: the Heikhal opens, the camera pushes inside, the light blooms, and the site appears
- Full-screen looping background video behind the whole site, with a pause/play button in the footer
- Minyanim synced automatically from the Yeshiva's calendar on montreal.zmanim.now (next 7 days, with Shabbat / Rosh Chodesh / holidays marked)
- Shabbat & Parasha updated every week from the **Hebcal API**, with an offline fallback
- Video shiurim library with search, category filters and theater mode
- Stripe donations: one-time or monthly, Chai presets, dedications, tax-receipt request, **Parnas Hayom**
- About & contact: mission, leadership, interactive map, contact form, WhatsApp / newsletter sign-up

---

## 1. Getting started

```bash
npm install
cp .env.example .env.local     # then fill in the values
npm run dev                    # http://localhost:3000
```

Production: `npm run build && npm start`, or deploy to **Cloudflare Workers** or **Vercel** (below).

### Deploying on Cloudflare Workers
The repository is already set up for Cloudflare ([OpenNext adapter](https://opennext.js.org/cloudflare)): `wrangler.jsonc`, `open-next.config.ts`.

1. Cloudflare dashboard → **Workers & Pages → Create → Import a repository** → pick this repo.
2. Keep the defaults: build command **`npm run build`**, deploy command **`npx wrangler deploy`**.
   (On Cloudflare, `npm run build` automatically turns the Next.js build into a Worker; see `scripts/cloudflare-postbuild.mjs`.)
3. The Worker must be named **`yeshiva`**, the `name` in `wrangler.jsonc`. If you name it differently in the dashboard,
   change **both** `name` and `services[0].service` in `wrangler.jsonc` to that same name.
4. Variables: `NEXT_PUBLIC_*` values go in **Settings → Build → Variables** (they are needed at build time);
   secret keys (`STRIPE_SECRET_KEY`, `RESEND_API_KEY`…) go in **Settings → Variables and Secrets**.

From your computer: `npm run cf:preview` (local preview in the Workers runtime) or `npm run cf:deploy`.

### Deploying on Vercel
Import the repository at vercel.com/new; no settings to change. Add the environment variables in the project settings.

---

## 2. Where to drop your files (`/public/assets`)

| File | What it is |
|---|---|
| `logo.png` | The Yeshiva logo (already included, cut out from the official logo) |
| `logo-gold.png` | Gold-on-navy version of the logo (spare, for print/social) |
| `heikhal-closed.jpg` | Intro photo: the Heikhal with **doors closed** (16:9) |
| `heikhal-open.jpg` | The **same framing** with the doors **open** and light inside |
| `background-video.mp4` | Background video for desktop (muted, looped) |
| `background-video-mobile.mp4` | Lighter 720p version for phones (optional) |
| `background-poster.jpg` | Still image shown while the video loads |
| `rosh-yeshiva.jpg` | Photo of the Rosh Yeshiva (optional, square) |

If the Heikhal photos are missing, a **drawn (SVG) Ark** is used automatically, so the intro always works.

### Fitting the doors to your photo
The intro cuts the two door leaves out of `heikhal-closed.jpg`. Open `data/intro.ts` and set `doors`
(the door rectangle, in % of the image). Visit **`/?introDebug=1`** to see the rectangle drawn in red over the photo while you adjust it.

### Generating the Heikhal photos with fal.ai
```bash
FAL_KEY=your_fal_key npm run media:generate          # both images
FAL_KEY=your_fal_key npm run media:generate closed   # only the closed one
```
The open image is generated **from** the closed one (Nano Banana Pro *edit*), so both line up.
The prompts are in `scripts/fal-generate.mjs`.

### Building the background video
The background uses three segments of the source video (0:05–0:11, 0:15–0:22, 0:40–0:43), joined with soft cross-fades:
```bash
# needs yt-dlp and ffmpeg (macOS: brew install yt-dlp ffmpeg)
npm run media:background
```
This writes `background-video.mp4`, `background-video-mobile.mp4` and `background-poster.jpg`.
Make sure you have permission to use the footage.

---

## 3. Updating content (no coding needed) — the `/data` folder

| File | What to edit |
|---|---|
| `data/site.ts` | Name, address, phone, email, map pin, WhatsApp link, charity number, Rosh Yeshiva text and bio, mission, history, leadership |
| *(nothing to edit)* | **Minyanim** come live from [montreal.zmanim.now](https://montreal.zmanim.now/beth-yosef-meir-rav-cremesi): change a time there and the site follows within 30 minutes |
| `data/minyanim.json` | Backup schedule, used only if zmanim.now is unreachable. `time: "07:00"` **or** `relative: "sunset"` / `"candles"` / `"havdalah"` + `offset` in minutes. `days`: 0 = Sunday … 6 = Saturday |
| `data/shiurim.json` | Video classes. YouTube/Vimeo play inside the site (`videoId`); Torah-Box entries open Torah-Box (`url`, `thumbnail`) |
| `data/announcements.json` | Events. Past events disappear by themselves; `highlight: true` puts one in the banner on the home page |
| `data/donations.ts` | Preset amounts, min/max, Parnas Hayom options and prices |
| `data/intro.ts` | Intro photo paths, door rectangle, background-video paths |
| `lib/i18n/dictionaries.ts` | Every interface label in French and English |

Every text has a French (`fr`) and English (`en`) version. Values in `[brackets]` are placeholders to replace.

---

## 4. Languages
- **FR | EN** switcher in the navigation bar and footer; the choice is remembered (cookie).
- First visit: the browser's language is used, otherwise French (`NEXT_PUBLIC_DEFAULT_LOCALE`).

## 5. Minyanim (zmanim.now)
`/api/minyanim` reads the Yeshiva's page on montreal.zmanim.now (`ZMANIM_NOW_URL`): one page per day, today + 6 days, cached 30 minutes.
The minyanim page, the "next minyan" widget and the home page all use it. If zmanim.now is down or changes its layout,
the site shows the backup schedule from `data/minyanim.json` with a note asking visitors to check zmanim.now.

## 6. Shabbat times (Hebcal)
`/api/shabbat` calls `https://www.hebcal.com/shabbat` and `https://www.hebcal.com/hebcal` (cached 1 h) for the location in `.env.local`
(defaults to the Yeshiva, 5771 avenue Eldridge: 18 min candle lighting, Havdalah 50 min). If Hebcal is unreachable,
the same data is calculated locally with `@hebcal/core`. Parasha names are given in English, French and Hebrew.

## 7. Donations (Stripe)
1. Create an account at https://dashboard.stripe.com and copy the keys into `.env.local`
   (`NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY`, `STRIPE_SECRET_KEY`).
2. **Payment methods**: Dashboard → Settings → Payment methods. Enable cards, Apple Pay, Google Pay,
   and **Canadian pre-authorized debits (ACSS)** for bank payments. The Payment Element shows whatever is enabled there.
3. **Apple Pay**: Settings → Payment method domains → add your domain.
4. Monthly donations create a Stripe subscription (the product is created automatically, or set `STRIPE_DONATION_PRODUCT_ID`).
5. Optional webhook (emails the office for each gift, with the dedication and receipt details):
   endpoint `https://YOUR-SITE/api/stripe/webhook`, events `payment_intent.succeeded` and `invoice.paid`,
   then put the signing secret in `STRIPE_WEBHOOK_SECRET`.

Dedication, Parnas Hayom date, tax-receipt request and mailing address are stored in the payment's **metadata**
(visible in the Stripe dashboard) so the office can issue the official charitable receipts.

> Interac Online is not offered by Stripe for online payments; Canadian bank payments go through ACSS pre-authorized debit.

## 8. Contact form & newsletter
Set `RESEND_API_KEY`, `EMAIL_FROM` and `CONTACT_TO_EMAIL` (https://resend.com). With `RESEND_AUDIENCE_ID`, newsletter sign-ups are
added to that audience; otherwise the office receives an email for each sign-up. Without these keys, messages are only written to the server log.

## 9. Accessibility & mobile
- The intro can be skipped, works with the keyboard (Enter), and is replaced by a simple fade when the system asks for reduced motion.
- The intro is shown once per browser session (`sessionStorage`). **"Replay intro"** in the footer plays it again.
- Background video: lighter file on phones, not loaded when data saver is on, paused by default with reduced motion, and a pause button in the footer.
