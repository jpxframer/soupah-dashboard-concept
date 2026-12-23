"use client";

import { useRouter } from "next/navigation";
import { useEffect, useLayoutEffect } from "react";
import { useStory } from "@/lib/use-story";
import { announce, setLoadingView } from "@/lib/view";
import { EmptyOverview } from "./empty";
import { Overview } from "./overview";

/** How long the loading view shows before the figures arrive. */
export const LOADING_MS = 3000;

/**
 * The Overview address. /?view=empty turns the empty state on, and the plain
 * address turns it off. /?view=loading shows the figures as grey shapes for
 * about three seconds, then the Overview, in place of the loading address.
 */
export function OverviewRoute({ view }: { view?: string }) {
  const { setEmpty } = useStory();
  const router = useRouter();
  const empty = view === "empty";
  const loading = view === "loading";

  // Before paint, so the sidebar never shows the other state's counts.
  useLayoutEffect(() => setEmpty(empty), [empty, setEmpty]);

  useLayoutEffect(() => {
    if (!loading) return;
    setLoadingView(true);
    announce("Loading the latest figures");
    let done = false;
    const timer = window.setTimeout(() => {
      done = true;
      announce("Figures loaded");
      router.replace("/", { scroll: false });
    }, LOADING_MS);
    return () => {
      window.clearTimeout(timer);
      setLoadingView(false);
      if (!done) announce("");
    };
  }, [loading, router]);

  // A later visit to the loading view should be announced again.
  useEffect(() => {
    if (!loading) return;
    return () => {
      window.setTimeout(() => announce(""), 2000);
    };
  }, [loading]);

  if (empty) return <EmptyOverview />;
  return <Overview loading={loading} />;
}
