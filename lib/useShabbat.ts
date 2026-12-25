"use client";

import { useEffect, useState } from "react";
import type { ShabbatInfo } from "./jewish";

let cache: { at: number; data: ShabbatInfo } | null = null;
let inflight: Promise<ShabbatInfo> | null = null;

/** Weekly Shabbat information from /api/shabbat (cached for the session, refreshed every 30 min) */
export function useShabbat() {
  const [data, setData] = useState<ShabbatInfo | null>(cache?.data ?? null);
  const [error, setError] = useState(false);

  useEffect(() => {
    if (cache && Date.now() - cache.at < 30 * 60 * 1000) return;
    inflight ??= fetch("/api/shabbat")
      .then((r) => {
        if (!r.ok) throw new Error(String(r.status));
        return r.json() as Promise<ShabbatInfo>;
      })
      .then((d) => {
        cache = { at: Date.now(), data: d };
        return d;
      })
      .finally(() => {
        inflight = null;
      });
    let alive = true;
    inflight.then((d) => alive && setData(d)).catch(() => alive && setError(true));
    return () => {
      alive = false;
    };
  }, []);

  return { data, error };
}
