"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { HambergerMenuIcon, SearchNormal1Icon } from "@/lib/icons";
import { FamilyMenu } from "./family-menu";
import { askToFind, FIND_HREF } from "./nav";
import { getScroller } from "./scroll";
import { Sidebar } from "./sidebar";
import { ChooseValueProvider } from "./choose-value";
import { ToastProvider } from "./toast";
import { useAnnouncement } from "@/lib/view";

/** Keys that scroll, and elements that use those keys themselves. */
const SCROLL_KEYS = new Set([" ", "PageUp", "PageDown", "Home", "End", "ArrowUp", "ArrowDown"]);
const USES_KEYS = "input, textarea, select, [contenteditable], [role=menu], [role=dialog], [role=group], [role=slider]";

function scrollPanelWithKeys(e: KeyboardEvent) {
  if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey || !SCROLL_KEYS.has(e.key)) return;
  const panel = getScroller();
  if (!panel) return;
  const active = document.activeElement as HTMLElement | null;
  // Focus inside the panel: the browser already scrolls it.
  if (active && panel.contains(active)) return;
  if (active?.closest(USES_KEYS)) return;
  // Space presses a focused button.
  if (e.key === " " && active?.closest("button, [role=button]")) return;

  const page = panel.clientHeight * 0.875;
  const top = {
    " ": e.shiftKey ? -page : page,
    PageUp: -page,
    PageDown: page,
    ArrowUp: -40,
    ArrowDown: 40,
    Home: -panel.scrollHeight,
    End: panel.scrollHeight,
  }[e.key]!;
  e.preventDefault();
  panel.scrollBy({ top });
}

const squareButton =
  "grid size-12 flex-none place-items-center rounded-[14px] bg-surface text-ink-strong shadow-[0_0_0_1px_var(--color-line),0_1px_2px_rgba(40,40,40,.05)]";

/** Sidebar on desktop; top bar and a full screen menu at 900px and below. */
export function AppShell({ children }: { children: ReactNode }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const openerRef = useRef<HTMLButtonElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const router = useRouter();

  const closeMenu = useCallback((returnFocus = false) => {
    setMenuOpen(false);
    if (returnFocus) requestAnimationFrame(() => openerRef.current?.focus());
  }, []);

  // ⌘K and Ctrl K: find a holding.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setMenuOpen(false);
        router.push(FIND_HREF);
        askToFind();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [router]);

  // Above 900px only the panel scrolls, so the browser can't scroll it from the
  // keyboard until something inside it has focus. Do it here instead.
  useEffect(() => {
    document.addEventListener("keydown", scrollPanelWithKeys);
    return () => document.removeEventListener("keydown", scrollPanelWithKeys);
  }, []);

  // While the phone menu is open: focus its close button, stop the page
  // scrolling behind it, close it with Escape, and close it if the window
  // grows wide enough for the sidebar.
  useEffect(() => {
    if (!menuOpen) return;
    closeRef.current?.focus();
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !e.defaultPrevented) closeMenu(true);
    };
    const wide = window.matchMedia("(min-width: 901px)");
    const onWide = () => wide.matches && closeMenu();

    document.addEventListener("keydown", onKey);
    wide.addEventListener("change", onWide);
    return () => {
      document.body.style.overflow = overflow;
      document.removeEventListener("keydown", onKey);
      wide.removeEventListener("change", onWide);
    };
  }, [menuOpen, closeMenu]);

  // The page was hidden until the saved choices were applied (see the layout).
  // By the frame after this, every part has drawn with them, so show it.
  useEffect(() => {
    const show = () => document.documentElement.classList.remove("story-wait");
    const frame = requestAnimationFrame(() => requestAnimationFrame(show));
    return () => cancelAnimationFrame(frame);
  }, []);

  // The top bar stays at the top at 900px and below. Its height goes into
  // --top-bar, so links to a card and keyboard focus stop below it.
  const topBarRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const bar = topBarRef.current;
    if (!bar || typeof ResizeObserver === "undefined") return;
    const root = document.documentElement;
    const observer = new ResizeObserver(() => root.style.setProperty("--top-bar", `${bar.offsetHeight}px`));
    observer.observe(bar);
    return () => observer.disconnect();
  }, []);

  const announcement = useAnnouncement();

  return (
    <ToastProvider>
    <ChooseValueProvider>
    <div className="flex min-h-dvh flex-col md:h-dvh md:flex-row md:overflow-hidden">
      {/* At 900px and below the top bar stays still and the page scrolls under it. */}
      <div ref={topBarRef} inert={menuOpen} className="sticky top-0 z-[6] flex items-center gap-2 bg-page p-3 md:hidden">
        <FamilyMenu variant="top" />
        <span className="flex-1 max-sm:hidden" />
        <Link href={FIND_HREF} onClick={askToFind} aria-label="Find a holding" className={squareButton}>
          <SearchNormal1Icon />
        </Link>
        <button
          ref={openerRef}
          type="button"
          aria-label="Open menu"
          aria-expanded={menuOpen}
          aria-controls="main-menu"
          onClick={() => setMenuOpen(true)}
          className={squareButton}
        >
          <HambergerMenuIcon />
        </button>
      </div>

      <Sidebar open={menuOpen} onClose={closeMenu} closeRef={closeRef} />

      <main
        inert={menuOpen}
        id="top"
        className="m-3 flex min-w-0 max-md:mt-0 flex-none flex-col rounded-3xl bg-surface shadow-[0_0_0_1px_var(--color-line)] md:ml-0 md:min-h-0 md:flex-1 md:overflow-hidden"
      >
        {children}
      </main>
      <p aria-live="polite" className="sr-only">
        {announcement}
      </p>
    </div>
    </ChooseValueProvider>
    </ToastProvider>
  );
}
