"use client";

import { useEffect, useState } from "react";
import type { LiveSchedule } from "./live-schedule";

let cache: { at: number; data: LiveSchedule } | null = null;
let inflight: Promise<LiveSchedule> | null = null;

/** Live minyan schedule from /api/minyanim (refreshed every 15 minutes while the page is open) */
export function useMinyanim() {
  const [data, setData] = useState<LiveSchedule | null>(cache?.data ?? null);
  const [error, setError] = useState(false);

  useEffect(() => {
    let alive = true;
    const load = () => {
      if (cache && Date.now() - cache.at < 15 * 60 * 1000) return setData(cache.data);
      inflight ??= fetch("/api/minyanim")
        .then((r) => {
          if (!r.ok) throw new Error(String(r.status));
          return r.json() as Promise<LiveSchedule>;
        })
        .then((d) => ((cache = { at: Date.now(), data: d }), d))
        .finally(() => (inflight = null));
      inflight.then((d) => alive && setData(d)).catch(() => alive && setError(true));
    };
    load();
    const id = setInterval(load, 15 * 60 * 1000);
    return () => {
      alive = false;
      clearInterval(id);
    };
  }, []);

  return { data, error };
}
