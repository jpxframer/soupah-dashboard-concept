"use client";

import Link from "next/link";
import { useLayoutEffect, useRef, type ReactNode, type WheelEvent } from "react";
import { ArrowLeftIcon } from "@/lib/icons";

// Above 900px the page header stays still and only the area under it
// scrolls, inside the white panel. At 900px and below the whole page scrolls.

/** Where each address was scrolled to, so Back returns there. */
const positions = new Map<string, number>();
let scroller: HTMLDivElement | null = null;
let poppedAt = 0;

const here = () => location.pathname + location.search + location.hash;
const fromBack = () => Date.now() - poppedAt < 1000;

function restore() {
  if (scroller && fromBack()) scroller.scrollTop = positions.get(here()) ?? 0;
}

if (typeof window !== "undefined") {
  window.addEventListener("popstate", () => {
    poppedAt = Date.now();
    // Back within the same page (after a link to a card): restore once it settles.
    requestAnimationFrame(() => requestAnimationFrame(restore));
  });
}

/** The panel's scrolling area above 900px, or null when the whole page scrolls. */
export function getScroller(): HTMLDivElement | null {
  if (!scroller) return null;
  return getComputedStyle(scroller).overflowY === "visible" ? null : scroller;
}

interface Props {
  title: string;
  subtitle?: ReactNode;
  /** A link back to the page this one belongs to, shown above the title. */
  back?: { href: string; label: string };
  /** Buttons on the right of the header. */
  actions?: ReactNode;
  children?: ReactNode;
}

/** One page inside the main panel: header, scrolling body, and the footer line. */
export function Page({ title, subtitle, back, actions, children }: Props) {
  const ref = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const el = ref.current!;
    scroller = el;
    // A new page starts at the top. Back and Forward return to where you were.
    el.scrollTop = fromBack() ? (positions.get(here()) ?? 0) : 0;
    const save = () => positions.set(here(), el.scrollTop);
    el.addEventListener("scroll", save, { passive: true });
    return () => {
      el.removeEventListener("scroll", save);
      if (scroller === el) scroller = null;
    };
  }, []);

  // The wheel over the header scrolls the content too.
  const onWheel = (e: WheelEvent) => {
    const el = getScroller();
    if (!el) return;
    const unit = e.deltaMode === 1 ? 40 : e.deltaMode === 2 ? el.clientHeight : 1;
    el.scrollBy({ top: e.deltaY * unit });
  };

  return (
    <>
      <header
        onWheel={onWheel}
        className="flex flex-wrap items-center gap-2.5 border-b border-line px-4 py-[18px] sm:px-7 md:flex-none md:overflow-hidden md:[scrollbar-gutter:stable] md:[scrollbar-width:thin]"
      >
        <div className="mr-auto max-sm:basis-full">
          {back && (
            <Link href={back.href} className="inline-flex min-h-6 items-center gap-1.5 text-muted hover:text-ink">
              <ArrowLeftIcon />
              {back.label}
            </Link>
          )}
          <h1 className={`text-lg leading-[1.35] font-medium tracking-[-0.02em] ${back ? "mt-0.5" : ""}`}>{title}</h1>
          {subtitle && <p className="text-muted">{subtitle}</p>}
        </div>
        {actions}
      </header>
      <div
        ref={ref}
        className="relative flex flex-1 flex-col md:min-h-0 md:overflow-y-auto md:[scrollbar-color:var(--color-estimated-sq)_transparent] md:[scrollbar-gutter:stable] md:[scrollbar-width:thin]"
      >
        <div className="flex flex-1 flex-col gap-3 px-3 pt-4 pb-5 sm:gap-4 sm:px-7 sm:pt-6 sm:pb-7">
          {children}
          <p className="mt-auto text-[13px] text-muted max-sm:order-2">
            Independent concept by Promise James. The family and all figures are invented.
          </p>
        </div>
      </div>
    </>
  );
}

/** A plain card, used by the placeholder pages until each screen is built. */
export function Placeholder({ id, title, children }: { id?: string; title: string; children?: ReactNode }) {
  return (
    <section id={id} className="scroll-mt-3 rounded-2xl p-4 shadow-[0_0_0_1px_var(--color-line)] sm:p-5">
      <h2 className="text-base leading-[1.3] font-semibold tracking-[-0.02em]">{title}</h2>
      {children && <div className="mt-1 text-muted">{children}</div>}
    </section>
  );
}
