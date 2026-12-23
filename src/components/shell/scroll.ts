// Scrolling for the main panel: remembers positions for Back, and takes
// menu links to their card every time, with a short outline on the card.
//
// Above 900px only the panel scrolls. At 900px and below the window does.

/** Where each address was scrolled to, so Back returns there. */
const positions = new Map<string, number>();
let scroller: HTMLDivElement | null = null;
let poppedAt = 0;
/** A card to land on once the next page is ready. Wins over any saved position. */
let pendingCard: string | null = null;

const here = () => location.pathname + location.search + location.hash;
const fromBack = () => Date.now() - poppedAt < 1000;

if (typeof window !== "undefined") {
  window.addEventListener("popstate", (e) => {
    // Next.js stores its own data on every history entry it or this app makes.
    // No data means only the # part changed, not Back or Forward: leave that to
    // the hashchange handler below.
    if (e.state === null) return;
    poppedAt = Date.now();
    pendingCard = null;
    // Back within the same page (after a link to a card): restore once it settles.
    requestAnimationFrame(() =>
      requestAnimationFrame(() => {
        if (scroller && fromBack() && !pendingCard) scrollTo(positions.get(here()) ?? 0);
      }),
    );
  });
  // Only the # part of the address changed, for example typed in the address bar.
  // After Back the restore above runs later and wins, so Back still returns to where you were.
  window.addEventListener("hashchange", () => {
    const id = location.hash.slice(1);
    if (id) scrollToCard(id, false);
  });
}

/** The panel's scrolling area above 900px, or null when the whole page scrolls. */
export function getScroller(): HTMLDivElement | null {
  if (!scroller) return null;
  return getComputedStyle(scroller).overflowY === "visible" ? null : scroller;
}

function scrollTo(top: number) {
  const panel = getScroller();
  if (panel) panel.scrollTop = top;
  else window.scrollTo({ top });
}

/** Called when a page's scrolling area appears. Returns a clean up function. */
export function registerScroller(el: HTMLDivElement) {
  scroller = el;
  if (pendingCard) {
    const id = pendingCard;
    pendingCard = null;
    requestAnimationFrame(() => scrollToCard(id));
  } else if (fromBack()) {
    scrollTo(positions.get(here()) ?? 0);
  } else if (location.hash && document.getElementById(location.hash.slice(1))) {
    // Opened with an address to a card: land on it.
    scrollToCard(location.hash.slice(1), false);
  } else {
    scrollTo(0);
  }
  const save = () => positions.set(here(), getScroller()?.scrollTop ?? window.scrollY);
  el.addEventListener("scroll", save, { passive: true });
  window.addEventListener("scroll", save, { passive: true });
  return () => {
    el.removeEventListener("scroll", save);
    window.removeEventListener("scroll", save);
    if (scroller === el) scroller = null;
  };
}

const flashTimers = new WeakMap<HTMLElement, number[]>();

/** Scroll a card to the top of the panel, below the header, and outline it briefly. */
export function scrollToCard(id: string, flash = true): boolean {
  const el = document.getElementById(id);
  if (!el) return false;
  el.scrollIntoView({ block: "start" });
  if (flash) {
    flashTimers.get(el)?.forEach(clearTimeout);
    el.dataset.flash = "on";
    flashTimers.set(el, [
      window.setTimeout(() => (el.dataset.flash = "off"), 1200),
      window.setTimeout(() => delete el.dataset.flash, 1500),
    ]);
  }
  return true;
}

/**
 * A click on a link to a card, like "/#loans". On the same page it scrolls to
 * the card every time, even if the address already ends in #loans. On another
 * page it remembers the card and lets the router open the page.
 * Returns true when it handled the click.
 */
export function goToCard(href: string, navigate: (href: string) => void): boolean {
  const [path, id] = href.split("#");
  if (!id) return false;
  if (location.pathname === path && !location.search) {
    if (location.hash !== `#${id}`) history.pushState(null, "", href);
    // Wait a frame so a closing phone menu is gone first.
    requestAnimationFrame(() => scrollToCard(id));
  } else {
    pendingCard = id;
    navigate(href);
  }
  return true;
}

/** Overview while on the Overview: back to the top, without the # part. */
export function goToTop(path: string): boolean {
  if (location.pathname !== path || location.search) return false;
  if (location.hash) history.pushState(null, "", path);
  requestAnimationFrame(() => scrollTo(0));
  return true;
}
