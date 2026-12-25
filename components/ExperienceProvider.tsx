"use client";

import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { intro } from "@/data/intro";

type IntroState = "intro" | "done";

type Ctx = {
  introState: IntroState;
  finishIntro: () => void;
  replayIntro: () => void;
  videoPlaying: boolean;
  setVideoPlaying: (v: boolean) => void;
};

const ExperienceContext = createContext<Ctx | null>(null);

export function ExperienceProvider({ children }: { children: React.ReactNode }) {
  // Server render always includes the intro; an inline script + CSS hide it for returning visitors.
  const [introState, setIntroState] = useState<IntroState>("intro");
  const [videoPlaying, setVideoPlaying] = useState(true);

  useEffect(() => {
    if (document.documentElement.dataset.intro === "seen") setIntroState("done");
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) setVideoPlaying(false);
  }, []);

  const finishIntro = useCallback(() => {
    try {
      sessionStorage.setItem(intro.sessionKey, "1");
    } catch {}
    document.documentElement.dataset.intro = "seen";
    setIntroState("done");
  }, []);

  const replayIntro = useCallback(() => {
    delete document.documentElement.dataset.intro;
    window.scrollTo({ top: 0 });
    setIntroState("intro");
  }, []);

  return (
    <ExperienceContext.Provider value={{ introState, finishIntro, replayIntro, videoPlaying, setVideoPlaying }}>
      {children}
    </ExperienceContext.Provider>
  );
}

export function useExperience() {
  const ctx = useContext(ExperienceContext);
  if (!ctx) throw new Error("useExperience must be used inside <ExperienceProvider>");
  return ctx;
}
