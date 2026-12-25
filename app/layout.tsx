import type { Metadata, Viewport } from "next";
import { Cormorant_Garamond, Frank_Ruhl_Libre, Inter } from "next/font/google";
import "./globals.css";
import { getRequestLocale } from "@/lib/i18n/server";
import { dictionaries } from "@/lib/i18n/dictionaries";
import { intro } from "@/data/intro";
import { AppShell } from "@/components/AppShell";

const cormorant = Cormorant_Garamond({ subsets: ["latin"], weight: ["400", "500", "600", "700"], variable: "--font-cormorant", display: "swap" });
const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });
const frank = Frank_Ruhl_Libre({ subsets: ["hebrew", "latin"], weight: ["400", "500", "700"], variable: "--font-frank", display: "swap" });

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getRequestLocale();
  return {
    metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"),
    title: { default: "Yeshiva Beit Yossef Meir — בית יוסף מאיר", template: "%s · Yeshiva Beit Yossef Meir" },
    description: dictionaries[locale].meta.description,
    icons: { icon: "/assets/logo.png", apple: "/assets/logo.png" },
    openGraph: { images: ["/assets/logo.png"], type: "website" },
  };
}

export const viewport: Viewport = { themeColor: "#050a16", width: "device-width", initialScale: 1 };

// Runs before React: skip the intro if it was already seen in this browser session
const introScript = `try{if(sessionStorage.getItem(${JSON.stringify(intro.sessionKey)}))document.documentElement.dataset.intro="seen"}catch(e){}`;

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const locale = await getRequestLocale();
  return (
    <html lang={locale} className={`${cormorant.variable} ${inter.variable} ${frank.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: introScript }} />
      </head>
      <body>
        <AppShell initialLocale={locale}>{children}</AppShell>
      </body>
    </html>
  );
}
