"use client";

import { useSyncExternalStore } from "react";
import { cfoBriefLede } from "@/content/cfo-brief";

function subscribe(): () => void {
  return () => {};
}

function currentLede(): string {
  return cfoBriefLede(new Date());
}

function serverLede(): string {
  return "";
}

/** Month and year in the browser. The prerender leaves the line blank so a cached brief does not freeze the month. */
export function CfoBriefDate() {
  const lede = useSyncExternalStore(subscribe, currentLede, serverLede);
  return <>{lede}</>;
}
