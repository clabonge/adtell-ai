"use client";

import { useSyncExternalStore } from "react";

function subscribe(): () => void {
  return () => {};
}

function currentYear(): number {
  return new Date().getFullYear();
}

function serverYear(): null {
  return null;
}

/** Current calendar year in the browser. The prerender leaves the year blank so a cached page does not freeze it. */
export function CopyrightYear() {
  const year = useSyncExternalStore(subscribe, currentYear, serverYear);
  return <>{year ?? ""}</>;
}
