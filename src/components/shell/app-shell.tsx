"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { HambergerMenuIcon, SearchNormal1Icon } from "@/lib/icons";
import { FamilyMenu } from "./family-menu";
import { FIND_HREF } from "./nav";
import { Sidebar } from "./sidebar";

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
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [router]);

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

  return (
    <div className="flex min-h-dvh flex-col md:flex-row">
      <div inert={menuOpen} className="flex items-center gap-2 px-3 pt-3 md:hidden">
        <FamilyMenu variant="top" />
        <span className="flex-1 max-sm:hidden" />
        <Link href={FIND_HREF} aria-label="Find a holding" className={squareButton}>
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
        className="m-3 flex min-w-0 flex-none flex-col rounded-3xl bg-surface shadow-[0_0_0_1px_var(--color-line)] md:ml-0 md:flex-1"
      >
        {children}
      </main>
    </div>
  );
}
