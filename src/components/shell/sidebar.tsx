"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useSyncExternalStore, type MouseEvent, type Ref } from "react";
import { family, holdings, loans } from "@/data/marlowe";
import { AddIcon, SearchNormal1Icon } from "@/lib/icons";
import { reviewItems, summarise } from "@/lib/story";
import { useStory } from "@/lib/use-story";
import { useLoadingView } from "@/lib/view";
import { EMPTY_HREF } from "@/components/screens/empty";
import { FamilyMenu } from "./family-menu";
import { useCommandMenu } from "./command-menu";
import { navItems, statusSquare, type CountKey } from "./nav";
import { goToCard, goToTop } from "./scroll";

const rowClass =
  "flex h-[38px] items-center gap-[11px] whitespace-nowrap rounded-[10px] px-2.5 max-md:h-[46px] max-md:text-base";

const subscribeNothing = () => () => {};

/** ⌘K on a Mac, Ctrl K everywhere else. */
function useShortcutLabel() {
  return useSyncExternalStore(
    subscribeNothing,
    () => (/Mac|iPhone|iPad/.test(navigator.platform) ? "⌘K" : "Ctrl K"),
    () => "⌘K",
  );
}

interface Props {
  /** Phone and tablet: the sidebar is open as a full screen menu. */
  open: boolean;
  onClose: (returnFocus?: boolean) => void;
  closeRef?: Ref<HTMLButtonElement>;
}

export function Sidebar({ open, onClose, closeRef }: Props) {
  const path = usePathname();
  const router = useRouter();
  const { state } = useStory();
  const summary = summarise(state);
  const review = reviewItems(state);
  const shortcut = useShortcutLabel();
  const openCommands = useCommandMenu();
  // Empty: no counts and nothing to review, and the Overview links stay empty.
  // Loading: counts stay hidden and the review items are grey shapes.
  const empty = state.empty === true;
  const loadingView = useLoadingView();
  const shape = loadingView ? ({ "data-fig": "", "aria-hidden": true } as const) : {};
  const hrefFor = (href: string) => (empty && (href === "/" || href.startsWith("/#")) ? EMPTY_HREF : href);

  const counts: Record<CountKey, number> = {
    holdings: summary.holdingCount,
    statements: summary.statements,
    loans: loans.length,
  };

  // Any link inside closes the phone menu. Links to a card scroll to it every
  // time, and Overview on the Overview goes back to the top. This runs before
  // the router sees the click, so it can take over.
  const onLinkClick = (e: MouseEvent) => {
    const link = (e.target as HTMLElement).closest("a");
    if (!link) return;
    if (open) onClose();
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    const href = link.getAttribute("href") ?? "";
    const handled =
      goToCard(href, (to) => router.push(to, { scroll: false })) || (href === "/" && goToTop("/"));
    if (handled) e.preventDefault();
  };

  return (
    <aside
      id="main-menu"
      aria-label="Main menu"
      onClickCapture={onLinkClick}
      {...(open ? { role: "dialog", "aria-modal": true } : {})}
      className={`flex w-full flex-col bg-page p-3 md:flex md:h-dvh md:w-[264px] md:flex-none md:overflow-y-auto md:[scrollbar-color:var(--color-estimated-sq)_transparent] md:[scrollbar-width:thin] ${
        open ? "max-md:fixed max-md:inset-0 max-md:z-10 max-md:overflow-auto" : "max-md:hidden"
      }`}
    >
      <div className="flex items-center gap-2">
        <FamilyMenu variant="side" onChoose={() => onClose()} />
        {open && (
          <button
            ref={closeRef}
            type="button"
            aria-label="Close menu"
            onClick={() => onClose(true)}
            className="grid size-12 flex-none place-items-center rounded-[14px] bg-surface text-ink-strong shadow-[0_0_0_1px_var(--color-line),0_1px_2px_rgba(40,40,40,.05)] md:hidden"
          >
            <AddIcon className="rotate-45" />
          </button>
        )}
      </div>

      <button
        type="button"
        onClick={(e) => {
          // From the phone menu, focus comes back to the menu button.
          if (open) onClose();
          openCommands(open ? document.querySelector<HTMLElement>('[aria-controls="main-menu"]') : e.currentTarget);
        }}
        className="my-3.5 flex h-[38px] items-center gap-[11px] rounded-[10px] bg-fill pr-1.5 pl-2.5 text-left text-muted max-md:h-11"
      >
        <SearchNormal1Icon className="flex-none" />
        <span className="flex-1">Search</span>
        <kbd className="rounded-[7px] bg-surface px-1.5 py-[3px] font-sans text-xs text-ink-strong max-md:hidden">
          {shortcut}
        </kbd>
      </button>

      <nav aria-label="Main" className="flex flex-1 flex-col gap-0.5">
        {navItems.map((item) => {
          const active = item.match?.(path) ?? false;
          const Icon = active ? item.activeIcon : item.icon;
          return (
            <Link
              key={item.label}
              href={hrefFor(item.href)}
              aria-current={active ? "page" : undefined}
              className={`${rowClass} ${
                active
                  ? "bg-surface font-medium text-ink shadow-[0_0_0_1px_var(--color-line),0_1px_2px_rgba(40,40,40,.05)]"
                  : "text-ink-strong hover:bg-fill"
              }`}
            >
              <Icon className="flex-none" />
              {item.label}
              {item.count && !empty && (
                <span
                  className={`ml-auto min-w-6 rounded-lg bg-fill px-[7px] py-0.5 text-center text-xs font-medium max-md:text-[13px] ${
                    loadingView ? "invisible" : ""
                  }`}
                >
                  {counts[item.count]}
                </span>
              )}
            </Link>
          );
        })}

        <Link
          href="/review"
          aria-current={path === "/review" ? "page" : undefined}
          className={`block px-2.5 pt-[22px] pb-2 text-[13px] hover:text-ink ${
            path === "/review" ? "font-medium text-ink" : "text-muted"
          }`}
        >
          Needs review
        </Link>
        {empty ? (
          <p className="px-2.5 py-2 text-muted">Nothing yet</p>
        ) : (
          review.map((r) => (
            <Link
              key={r.id}
              href={`/review#${r.id}`}
              inert={loadingView}
              className={`${rowClass} text-ink-strong hover:bg-fill`}
            >
              <span aria-hidden="true" {...shape} className={`mx-[5px] size-2.5 flex-none rounded-[3px] ${statusSquare[r.status]}`} />
              <span {...shape}>{holdings.find((h) => h.id === r.id)?.name}</span>
            </Link>
          ))
        )}
      </nav>

      <div className="flex items-center gap-[11px] px-2.5 pt-2.5 pb-1">
        <span
          aria-hidden="true"
          className="grid size-[34px] place-items-center rounded-full bg-brand-soft text-xs font-semibold text-brand"
        >
          {family.user
            .split(" ")
            .map((w) => w[0])
            .join("")}
        </span>
        <span className="leading-[1.35]">
          <span className="block font-medium">{family.user}</span>
          <span className="block text-[13px] text-muted">{family.role}</span>
        </span>
      </div>
    </aside>
  );
}
