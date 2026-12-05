"use client";

import { useSyncExternalStore } from "react";
import { formatDay, timeAgo } from "./utils";

// The current time, read only on the client. During server rendering and
// prerendering it is null, so cached pages never depend on the clock; the
// value refreshes once a minute.

function subscribe(onChange: () => void) {
  const id = setInterval(onChange, 60_000);
  return () => clearInterval(id);
}

const getSnapshot = () => Math.floor(Date.now() / 60_000) * 60_000;
const getServerSnapshot = () => null;

export function useNow(): number | null {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}

/** "3 days ago" on the client; the absolute date on the server. */
export function RelativeTime({ ms, prefix = "" }: { ms: number; prefix?: string }) {
  const now = useNow();
  return (
    <time dateTime={new Date(ms).toISOString()} title={formatDay(ms)}>
      {prefix}
      {now === null ? formatDay(ms) : timeAgo(ms, now)}
    </time>
  );
}
