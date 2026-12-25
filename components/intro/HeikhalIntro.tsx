"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { motion, useAnimate, useReducedMotion } from "framer-motion";
import { useI18n } from "@/lib/i18n/I18nProvider";
import { intro } from "@/data/intro";
import { ArkDoorArt, ArkInteriorArt, ArkSurroundArt, FALLBACK_DOORS } from "./ArkArt";

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
const EASE_DOOR = [0.6, 0.02, 0.22, 1] as const;
const EASE_ZOOM = [0.5, 0, 0.85, 0.3] as const;

/**
 * Opening cinematic:
 *   closed Heikhal + logo  →  click  →  doors swing open  →  camera pushes in
 *   →  golden-white light blooms  →  fades to reveal the site.
 *
 * The doors are cut from the "closed" photo along the rectangle defined in
 * data/intro.ts, so any photo can be used. If photos are missing an
 * SVG-drawn Ark is used instead.
 */
export function HeikhalIntro({ onDone }: { onDone: () => void }) {
  const { t } = useI18n();
  const reduce = useReducedMotion();
  const [scope, animate] = useAnimate<HTMLDivElement>();
  const [phase, setPhase] = useState<"idle" | "opening" | "revealing">("idle");
  const [photos, setPhotos] = useState<boolean | null>(null);
  const [debug, setDebug] = useState(false);
  const buttonRef = useRef<HTMLButtonElement>(null);

  // Check that both photos exist; otherwise use the drawn Ark
  useEffect(() => {
    let alive = true;
    const load = (src: string) =>
      new Promise<boolean>((res) => {
        const img = new window.Image();
        img.onload = () => res(true);
        img.onerror = () => res(false);
        img.src = src;
      });
    Promise.all([load(intro.closedImage), load(intro.openImage)]).then(([a, b]) => alive && setPhotos(a && b));
    setDebug(new URLSearchParams(window.location.search).has("introDebug"));
    buttonRef.current?.focus({ preventScroll: true });
    return () => {
      alive = false;
    };
  }, []);

  const doors = photos === false ? FALLBACK_DOORS : intro.doors;
  const ar = photos === false ? 16 / 9 : intro.aspectRatio;
  const origin = `${doors.x + doors.width / 2}% ${doors.y + doors.height / 2}%`;
  const hole = (() => {
    const x1 = doors.x, y1 = doors.y, x2 = doors.x + doors.width, y2 = doors.y + doors.height;
    return `polygon(evenodd, 0% 0%, 100% 0%, 100% 100%, 0% 100%, 0% 0%, ${x1}% ${y1}%, ${x2}% ${y1}%, ${x2}% ${y2}%, ${x1}% ${y2}%, ${x1}% ${y1}%)`;
  })();

  async function enter() {
    if (phase !== "idle") return;
    setPhase("opening");

    if (reduce) {
      await animate(scope.current, { opacity: 0 }, { duration: 0.6 });
      onDone();
      return;
    }

    const mobile = window.innerWidth < 768;

    animate(".intro-logo", { opacity: 0, scale: 0.8, filter: "blur(8px)" }, { duration: 0.8, ease: "easeIn" });
    animate(".intro-ui", { opacity: 0, y: 12 }, { duration: 0.4 });
    await wait(300);

    // 1. Doors swing open (toward the viewer)
    animate(".inner-glow", { opacity: [0, 1] }, { duration: 1.8, ease: "easeOut" });
    animate(".rays", { opacity: [0, 0.9] }, { duration: 2.2, delay: 0.5, ease: "easeOut" });
    animate(".leaf-left", { rotateY: -118 }, { duration: 2.3, ease: EASE_DOOR });
    animate(".leaf-right", { rotateY: 118 }, { duration: 2.3, ease: EASE_DOOR });
    animate(".leaf-shade", { opacity: [0, 0.7] }, { duration: 2.0 });
    animate(".closed-surround", { opacity: 0 }, { duration: 1.8, delay: 0.5 });
    await wait(1300);

    // 2. Camera pushes into the Ark
    animate(".camera", { scale: mobile ? 3.4 : 5.5 }, { duration: 2.6, ease: EASE_ZOOM });
    await wait(1500);

    // 3. Light blooms and fills the screen
    await animate(".bloom", { opacity: 1, scale: [0.6, 1.4] }, { duration: 1.1, ease: "easeIn" });
    setPhase("revealing");
    animate(".stage", { opacity: 0 }, { duration: 0.05 });
    animate(scope.current, { backgroundColor: "rgba(5,10,22,0)" }, { duration: 0.05 });

    // 4. Light fades away, revealing the site
    await animate(".bloom", { opacity: 0 }, { duration: 1.5, ease: "easeOut" });
    onDone();
  }

  return (
    <div
      id="heikhal-intro"
      ref={scope}
      role="dialog"
      aria-modal="true"
      aria-label={t.intro.aria}
      className={`fixed inset-0 z-[100] overflow-hidden bg-navy-950 ${phase === "revealing" ? "pointer-events-none" : ""}`}
    >
      {/* Stage keeps the photo's aspect ratio and covers the viewport (like object-fit: cover) */}
      <div className="stage absolute top-1/2 left-1/2 motion-safe:animate-[kenburns_18s_ease-in-out_infinite_alternate]"
        style={{
          width: `max(100vw, calc(100vh * ${ar}))`,
          height: `max(100vh, calc(100vw / ${ar}))`,
          translate: "-50% -50%",
        }}
      >
        <div className="camera absolute inset-0 will-change-transform" style={{ transformOrigin: origin }}>
          {/* Interior (doors open) */}
          <div className="absolute inset-0">
            {photos ? (
              <Image src={intro.openImage} alt="" fill priority sizes="100vw" className="object-cover" />
            ) : (
              photos === false && <ArkInteriorArt doors={doors} />
            )}
          </div>

          {/* Warm light from inside the Ark */}
          <div
            className="inner-glow absolute opacity-0 mix-blend-screen"
            style={{
              left: `${doors.x - doors.width * 0.25}%`,
              top: `${doors.y - doors.height * 0.15}%`,
              width: `${doors.width * 1.5}%`,
              height: `${doors.height * 1.3}%`,
              background: "radial-gradient(ellipse at center, rgba(255,250,235,0.95) 0%, rgba(246,214,130,0.6) 30%, rgba(212,175,55,0.18) 60%, transparent 75%)",
            }}
          />
          <div
            className="rays pointer-events-none absolute opacity-0 mix-blend-screen"
            style={{
              left: `${doors.x + doors.width / 2 - 60}%`,
              top: `${doors.y + doors.height / 2 - 60}%`,
              width: "120%",
              height: "120%",
              background: "repeating-conic-gradient(from 0deg at 50% 50%, rgba(255,240,200,0.22) 0deg 4deg, transparent 4deg 13deg)",
              maskImage: "radial-gradient(circle at 50% 50%, black 0%, transparent 45%)",
              WebkitMaskImage: "radial-gradient(circle at 50% 50%, black 0%, transparent 45%)",
            }}
          />

          {/* Surroundings of the closed Ark (cross-fades to the open photo while the doors move) */}
          <div className="closed-surround absolute inset-0" style={{ clipPath: hole }}>
            {photos ? (
              <Image src={intro.closedImage} alt="" fill priority sizes="100vw" className="object-cover" />
            ) : (
              photos === false && <ArkSurroundArt doors={doors} />
            )}
          </div>

          {/* The two door leaves */}
          <div
            className="absolute"
            style={{
              left: `${doors.x}%`,
              top: `${doors.y}%`,
              width: `${doors.width}%`,
              height: `${doors.height}%`,
              perspective: "1600px",
            }}
          >
            {(["left", "right"] as const).map((side) => (
              <div
                key={side}
                className={`leaf-${side} absolute top-0 h-full w-1/2 ${side === "left" ? "left-0" : "right-0"}`}
                style={{ transformOrigin: side === "left" ? "left center" : "right center", transformStyle: "preserve-3d" }}
              >
                {/* front */}
                <div className="absolute inset-0 overflow-hidden" style={{ backfaceVisibility: "hidden" }}>
                  {photos ? (
                    // The leaf shows its own slice of the closed photo
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={intro.closedImage}
                      alt=""
                      draggable={false}
                      className="absolute max-w-none select-none"
                      style={{
                        width: `${(100 / (doors.width / 2)) * 100}%`,
                        height: `${(100 / doors.height) * 100}%`,
                        left: side === "left" ? `${-(doors.x / (doors.width / 2)) * 100}%` : `${-((doors.x + doors.width / 2) / (doors.width / 2)) * 100}%`,
                        top: `${-(doors.y / doors.height) * 100}%`,
                      }}
                    />
                  ) : (
                    photos === false && <ArkDoorArt side={side} />
                  )}
                  <div className="leaf-shade absolute inset-0 bg-gradient-to-r from-black/70 to-black/20 opacity-0" />
                </div>
                {/* back (seen once the leaf swings past 90°) */}
                <div
                  className="absolute inset-0 border border-gold/40 bg-gradient-to-br from-[#3b2414] via-[#2a180c] to-[#140a04]"
                  style={{ transform: "rotateY(180deg)", backfaceVisibility: "hidden" }}
                />
              </div>
            ))}
          </div>

          {debug && (
            <div
              className="absolute border-2 border-dashed border-red-500 bg-red-500/10"
              style={{ left: `${doors.x}%`, top: `${doors.y}%`, width: `${doors.width}%`, height: `${doors.height}%` }}
            />
          )}
        </div>

        {/* Atmosphere: vignette + floating dust */}
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_35%,rgba(3,6,14,0.85)_100%)]" />
      </div>

      <Dust />

      {/* Foreground: logo + prompt */}
      <div className="absolute inset-0 flex flex-col items-center justify-center px-6">
        <motion.button
          ref={buttonRef}
          type="button"
          onClick={enter}
          aria-label={t.intro.aria}
          initial={{ opacity: 0, scale: 0.92, y: 10 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: 1.4, ease: [0.2, 0.7, 0.2, 1], delay: 0.3 }}
          className="intro-logo group relative cursor-pointer rounded-[2rem] outline-none focus-visible:ring-4 focus-visible:ring-gold/60"
        >
          <span aria-hidden className="absolute inset-[-12%] rounded-full bg-[radial-gradient(circle,rgba(212,175,55,0.35)_0%,transparent_65%)] blur-2xl transition group-hover:opacity-100 motion-safe:animate-[glow_3s_ease-in-out_infinite]" />
          <Image
            src={intro.logo}
            alt=""
            width={520}
            height={416}
            priority
            className="relative h-auto w-[min(72vw,420px)] motion-safe:animate-pulse-soft"
          />
        </motion.button>

        <motion.div
          className="intro-ui mt-8 text-center"
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1.2, duration: 1 }}
        >
          <button type="button" onClick={enter} className="font-serif text-2xl tracking-wide text-cream drop-shadow-[0_2px_12px_rgba(0,0,0,0.8)] sm:text-3xl">
            {t.intro.enter}
          </button>
          <p className="mt-1 text-sm tracking-[0.3em] text-gold-light/80 uppercase">{t.intro.enterAlt}</p>
          <span aria-hidden className="mx-auto mt-4 block h-10 w-px bg-gradient-to-b from-gold/80 to-transparent motion-safe:animate-pulse" />
        </motion.div>
      </div>

      <button
        type="button"
        onClick={onDone}
        className="intro-ui absolute top-4 right-4 rounded-full border border-white/20 bg-black/30 px-4 py-2 text-xs font-medium text-cream/80 backdrop-blur transition hover:text-cream sm:top-6 sm:right-6"
      >
        {t.intro.skip} →
      </button>

      {/* Bloom of light */}
      <div
        className="bloom pointer-events-none absolute inset-0 opacity-0"
        style={{
          background:
            "radial-gradient(circle at 50% 50%, #fffdf6 0%, #fff6dc 30%, #f3d98d 58%, rgba(212,175,55,0.85) 78%, rgba(212,175,55,0.5) 100%)",
        }}
      />

      <style>{`
        @keyframes kenburns { from { transform: scale(1.02); } to { transform: scale(1.07); } }
        @keyframes glow { 0%,100% { opacity: .55 } 50% { opacity: 1 } }
        @keyframes rise { from { transform: translateY(0); opacity: 0 } 15% { opacity: .9 } to { transform: translateY(-110vh); opacity: 0 } }
      `}</style>
    </div>
  );
}

/** Slowly rising golden dust motes */
function Dust() {
  const motes = Array.from({ length: 26 }, (_, i) => ({
    left: (i * 37) % 100,
    delay: (i * 1.7) % 14,
    duration: 12 + ((i * 7) % 10),
    size: 1 + ((i * 13) % 3),
  }));
  return (
    <div aria-hidden className="intro-ui pointer-events-none absolute inset-0 overflow-hidden motion-reduce:hidden">
      {motes.map((m, i) => (
        <span
          key={i}
          className="absolute bottom-[-10px] rounded-full bg-gold-light shadow-[0_0_6px_rgba(236,211,140,0.9)]"
          style={{ left: `${m.left}%`, width: m.size * 2, height: m.size * 2, animation: `rise ${m.duration}s linear ${m.delay}s infinite`, opacity: 0 }}
        />
      ))}
    </div>
  );
}
