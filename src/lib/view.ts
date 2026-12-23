"use client";

// Two small pieces of page state the shell needs: whether the loading view is
// showing (the sidebar hides its counts), and a line for screen readers that
// outlives a page change ("Loading", then "Figures loaded").

import { useSyncExternalStore } from "react";

let loading = false;
let message = "";
const listeners = new Set<() => void>();
const notify = () => listeners.forEach((l) => l());
const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => listeners.delete(l);
};

export function setLoadingView(on: boolean) {
  if (loading === on) return;
  loading = on;
  notify();
}

export function useLoadingView() {
  return useSyncExternalStore(subscribe, () => loading, () => false);
}

/** Say something once to screen readers, through the shell's live region. */
export function announce(text: string) {
  message = text;
  notify();
}

export function useAnnouncement() {
  return useSyncExternalStore(subscribe, () => message, () => "");
}
