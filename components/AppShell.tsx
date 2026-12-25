"use client";

import { useEffect } from "react";
import { I18nProvider } from "@/lib/i18n/I18nProvider";
import type { Locale } from "@/lib/i18n/config";
import { ExperienceProvider, useExperience } from "./ExperienceProvider";
import { BackgroundVideo } from "./BackgroundVideo";
import { Navbar } from "./Navbar";
import { Footer } from "./Footer";
import { HeikhalIntro } from "./intro/HeikhalIntro";

function Shell({ children }: { children: React.ReactNode }) {
  const { introState, finishIntro } = useExperience();
  const showIntro = introState === "intro";

  // Lock page scroll while the intro is on screen
  useEffect(() => {
    document.body.style.overflow = showIntro ? "hidden" : "";
  }, [showIntro]);

  return (
    <>
      <BackgroundVideo />
      <div aria-hidden={showIntro || undefined} className="relative flex min-h-dvh flex-col">
        <Navbar />
        <main className="flex-1 px-4 pt-28 pb-16 sm:px-6 lg:px-8">{children}</main>
        <Footer />
      </div>
      {showIntro && <HeikhalIntro onDone={finishIntro} />}
    </>
  );
}

export function AppShell({ initialLocale, children }: { initialLocale: Locale; children: React.ReactNode }) {
  return (
    <I18nProvider initialLocale={initialLocale}>
      <ExperienceProvider>
        <Shell>{children}</Shell>
      </ExperienceProvider>
    </I18nProvider>
  );
}
