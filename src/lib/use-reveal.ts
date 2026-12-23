"use client";

// Lets the Overview show a change happening: scroll to the top, then count
// from the old figures to the new ones. Only changes asked for with
// revealNextChange() play; everything else changes at once.

import { useCallback, useEffect, useState } from "react";
import { getScroller } from "@/components/shell/scroll";
import type { StoryState } from "./story";

const DURATION = 700;
/** Counts requests, so each one plays once. */
let requested = 0;

/** Play the next change of state on the Overview, if the Overview is showing. */
export function revealNextChange() {
  if (window.location.pathname === "/") requested += 1;
}

interface Reveal {
  from: StoryState;
  to: StoryState;
  /** 0 to 1, already eased. */
  t: number;
  id: number;
}

const reducedMotion = () =>
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export function useReveal(state: StoryState) {
  const [seen, setSeen] = useState(state);
  const [reveal, setReveal] = useState<Reveal | null>(null);
  const [handled, setHandled] = useState(requested);

  // A new state: hold the old figures until the count starts.
  if (state !== seen) {
    setSeen(state);
    if (requested !== handled) {
      setHandled(requested);
      setReveal({ from: seen, to: state, t: reducedMotion() ? 1 : 0, id: (reveal?.id ?? 0) + 1 });
    } else if (reveal) {
      setReveal(null);
    }
  }

  const id = reveal?.id;
  useEffect(() => {
    if (id === undefined) return;
    const scroller = getScroller();
    const target: HTMLElement | Window = scroller ?? window;
    const top = scroller ? scroller.scrollTop : window.scrollY;
    let raf = 0;
    let timer = 0;

    if (reducedMotion()) {
      target.scrollTo({ top: 0 });
      raf = requestAnimationFrame(() => setReveal(null));
      return () => cancelAnimationFrame(raf);
    }

    const count = () => {
      target.removeEventListener("scrollend", count);
      window.clearTimeout(timer);
      const start = performance.now();
      const step = (now: number) => {
        const p = Math.min(1, (now - start) / DURATION);
        const eased = 1 - Math.pow(1 - p, 3);
        if (p < 1) {
          setReveal((r) => (r && r.id === id ? { ...r, t: eased } : r));
          raf = requestAnimationFrame(step);
        } else {
          setReveal((r) => (r && r.id === id ? null : r));
        }
      };
      raf = requestAnimationFrame(step);
    };

    if (top < 2) {
      count();
    } else {
      target.addEventListener("scrollend", count);
      timer = window.setTimeout(count, 900);
      target.scrollTo({ top: 0, behavior: "smooth" });
    }
    return () => {
      target.removeEventListener("scrollend", count);
      window.clearTimeout(timer);
      cancelAnimationFrame(raf);
    };
  }, [id]);

  /** A figure as it should be drawn right now. */
  const mix = useCallback(
    (f: (s: StoryState) => number) => (reveal ? f(reveal.from) + (f(reveal.to) - f(reveal.from)) * reveal.t : f(state)),
    [reveal, state],
  );
  return { mix, playing: reveal !== null };
}
