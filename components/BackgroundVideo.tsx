"use client";

import { useEffect, useRef, useState } from "react";
import { backgroundVideo } from "@/data/intro";
import { useExperience } from "./ExperienceProvider";

/**
 * Full-screen, muted, looping background video behind the whole site,
 * with a dark gradient overlay so text stays readable.
 * Falls back to an animated gradient if the video file is missing.
 */
export function BackgroundVideo() {
  const ref = useRef<HTMLVideoElement>(null);
  const { videoPlaying, introState } = useExperience();
  const [src, setSrc] = useState<string | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const small = window.matchMedia("(max-width: 767px)").matches;
    const saveData = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;
    if (saveData) return setFailed(true);
    setSrc(small ? backgroundVideo.mobile : backgroundVideo.desktop);
  }, []);

  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    if (videoPlaying) v.play().catch(() => {});
    else v.pause();
  }, [videoPlaying, src, introState]);

  const onError = () => {
    // mobile file missing → try the desktop file once, then give up
    if (src === backgroundVideo.mobile) setSrc(backgroundVideo.desktop);
    else setFailed(true);
  };

  return (
    <div aria-hidden className="fixed inset-0 -z-10 overflow-hidden bg-navy-950">
      {/* Fallback / underlay: slow drifting light */}
      <div className="absolute inset-0">
        <div className="absolute -top-1/4 left-1/4 h-[70vmax] w-[70vmax] rounded-full bg-gold/10 blur-[120px] motion-safe:animate-[drift_24s_ease-in-out_infinite]" />
        <div className="absolute -bottom-1/3 -left-1/4 h-[60vmax] w-[60vmax] rounded-full bg-navy-700/50 blur-[100px]" />
      </div>
      {src && !failed && (
        <video
          ref={ref}
          key={src}
          className="absolute inset-0 h-full w-full object-cover"
          src={src}
          poster={backgroundVideo.poster}
          autoPlay={videoPlaying}
          muted
          loop
          playsInline
          preload="auto"
          onError={onError}
        />
      )}
      {/* Readability overlay */}
      <div className="absolute inset-0 bg-gradient-to-b from-navy-950/75 via-navy-950/55 to-navy-950/90" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_0%,rgb(5_10_22/0.65)_100%)]" />
      <style>{`@keyframes drift{0%,100%{transform:translate(0,0)}50%{transform:translate(-8%,6%)}}`}</style>
    </div>
  );
}
