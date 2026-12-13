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

export function CopyrightYear() {
  const year = useSyncExternalStore(subscribe, currentYear, serverYear);
  return <>{year ?? ""}</>;
}
