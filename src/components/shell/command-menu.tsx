"use client";

import { useRouter } from "next/navigation";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type ComponentType,
  type ReactNode,
  type SVGProps,
} from "react";
import {
  AddIcon,
  ArrowLeftIcon,
  ArrowRightIcon,
  BankIcon,
  Calendar1Icon,
  ClockIcon,
  DocumentTextIcon,
  HierarchyIcon,
  Home2Icon,
  SearchNormal1Icon,
  Wallet3Icon,
} from "@/lib/icons";
import { holdingsFor, matchesQuery } from "@/lib/story";
import { money } from "@/lib/format";
import { useStory } from "@/lib/use-story";
import { EMPTY_HREF } from "@/components/screens/empty";
import { useChooseValue } from "./choose-value";
import { askToFind, findHref } from "./nav";
import { goToCard, goToTop } from "./scroll";

type Icon = ComponentType<SVGProps<SVGSVGElement> & { size?: number }>;

interface Command {
  id: string;
  group: "Actions" | "Pages" | "Holdings";
  label: string;
  detail?: string;
  icon?: Icon;
  run: () => void;
}

const OpenContext = createContext<(opener: HTMLElement | null) => void>(() => {});

/** Open the command menu. Pass the control that opened it, so focus can go back to it. */
export function useCommandMenu() {
  return useContext(OpenContext);
}

/** ⌘K or Ctrl K, the sidebar search and the phone search button open it. */
export function CommandMenuProvider({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const opener = useRef<HTMLElement | null>(null);

  const show = useCallback((el: HTMLElement | null) => {
    opener.current = el;
    setOpen(true);
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        if (!open) show(document.activeElement as HTMLElement | null);
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, show]);

  return (
    <OpenContext.Provider value={show}>
      {children}
      {open && <CommandMenu opener={opener} onClose={() => setOpen(false)} />}
    </OpenContext.Provider>
  );
}

function CommandMenu({ opener, onClose }: { opener: React.RefObject<HTMLElement | null>; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const router = useRouter();
  const { state, restart } = useStory();
  const chooseValue = useChooseValue();
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const listId = useId();
  const empty = state.empty === true;

  useEffect(() => {
    const dialog = ref.current;
    if (dialog && !dialog.open) dialog.showModal();
  }, []);

  /** Close, then run the command. Without one, focus goes back where it was. */
  const finish = (command?: Command) => {
    ref.current?.close();
    onClose();
    if (command) command.run();
    else requestAnimationFrame(() => opener.current?.focus());
  };

  const go = (href: string) => {
    if (!goToCard(href, (to) => router.push(to, { scroll: false })) && !(href === "/" && goToTop("/"))) {
      router.push(href);
    }
  };
  // In the empty state, the Overview and its cards stay empty.
  const page = (href: string) => () => go(empty && (href === "/" || href.startsWith("/#")) ? EMPTY_HREF : href);

  const commands = useMemo<Command[]>(() => {
    const list: Command[] = [
      { id: "add", group: "Actions", label: "Add a statement", icon: AddIcon, run: page("/add") },
      {
        id: "find",
        group: "Actions",
        label: "Find a holding",
        icon: SearchNormal1Icon,
        run: () => {
          router.push(findHref());
          askToFind();
        },
      },
    ];
    if (!empty && state.harbour === "open") {
      list.push({
        id: "choose",
        group: "Actions",
        label: "Choose a value for Harbour House",
        icon: DocumentTextIcon,
        run: () => chooseValue(opener.current),
      });
    }
    list.push(
      {
        id: "restart",
        group: "Actions",
        label: "Restart demo",
        icon: ArrowLeftIcon,
        run: () => {
          restart();
          router.push("/");
        },
      },
      { id: "overview", group: "Pages", label: "Overview", icon: Home2Icon, run: page("/") },
      { id: "holdings", group: "Pages", label: "Holdings", icon: Wallet3Icon, run: page("/holdings") },
      { id: "review", group: "Pages", label: "Review list", icon: ArrowRightIcon, run: page("/review") },
      { id: "changes", group: "Pages", label: "What changed", icon: Calendar1Icon, run: page("/changes") },
      { id: "cash", group: "Pages", label: "Time to cash", icon: ClockIcon, run: page("/#time-to-cash") },
      { id: "loans", group: "Pages", label: "Loans", icon: BankIcon, run: page("/#loans") },
      { id: "owners", group: "Pages", label: "Who owns what", icon: HierarchyIcon, run: page("/#who-owns-what") },
    );
    return list;
    // `page` and `chooseValue` only read the current state, which is listed.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [empty, state.harbour]);

  const q = query.trim().toLowerCase();
  const shown = useMemo(() => {
    const matched = commands.filter((c) => !q || c.label.toLowerCase().includes(q));
    // Typing also finds holdings, except in the empty state, which has none.
    if (!q || empty) return matched;
    const holdings: Command[] = holdingsFor(state)
      .filter((h) => matchesQuery(h, q))
      .map((h) => ({
        id: `holding-${h.id}`,
        group: "Holdings",
        icon: Wallet3Icon,
        label: h.name,
        detail: h.value === null ? "Not counted" : money(h.value),
        run: () => {
          router.push(findHref(h.name));
          askToFind(h.name);
        },
      }));
    return [...matched, ...holdings];
  }, [commands, q, empty, state, router]);

  const current = Math.min(active, Math.max(shown.length - 1, 0));
  const groups = (["Actions", "Pages", "Holdings"] as const).filter((g) => shown.some((c) => c.group === g));

  useEffect(() => {
    listRef.current?.querySelector(`[data-index="${current}"]`)?.scrollIntoView({ block: "nearest" });
  }, [current]);

  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown" && shown.length) {
      e.preventDefault();
      setActive((current + 1) % shown.length);
    } else if (e.key === "ArrowUp" && shown.length) {
      e.preventDefault();
      setActive((current - 1 + shown.length) % shown.length);
    } else if (e.key === "Enter" && shown[current]) {
      e.preventDefault();
      finish(shown[current]);
    }
  };

  const kbd = "rounded-[6px] px-1.5 py-px font-sans text-xs text-ink-strong shadow-[0_0_0_1px_var(--color-line)]";

  return (
    <dialog
      ref={ref}
      aria-label="Search"
      onCancel={(e) => {
        e.preventDefault();
        finish();
      }}
      onMouseDown={(e) => {
        // A click on the dimmed page outside the menu.
        if (e.target === ref.current) {
          const r = ref.current.getBoundingClientRect();
          if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) finish();
        }
      }}
      className="fixed inset-x-0 top-[120px] mx-auto my-0 flex max-h-[min(560px,calc(100dvh-160px))] w-[620px] max-w-[calc(100vw-24px)] flex-col overflow-hidden rounded-3xl border-0 bg-surface p-0 text-ink shadow-[0_0_0_1px_var(--color-line),0_24px_60px_rgba(0,0,0,.18)] backdrop:bg-[rgba(18,18,18,.32)] motion-safe:animate-[fade-in_160ms_ease-out] max-sm:inset-0 max-sm:top-0 max-sm:h-dvh max-sm:max-h-none max-sm:w-full max-sm:max-w-none max-sm:rounded-none"
    >
      <div className="flex flex-none items-center gap-3 border-b border-line px-5 max-sm:px-4">
        <SearchNormal1Icon className="flex-none text-muted" />
        <input
          autoFocus
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setActive(0);
          }}
          onKeyDown={onKey}
          placeholder="Go to a page or find a holding"
          aria-label="Go to a page or find a holding"
          role="combobox"
          aria-expanded="true"
          aria-controls={listId}
          aria-activedescendant={shown[current] ? `${listId}-${current}` : undefined}
          autoComplete="off"
          spellCheck={false}
          className="h-[60px] min-w-0 flex-1 bg-transparent text-base outline-none placeholder:text-muted"
        />
        <kbd className={`${kbd} max-sm:hidden`}>Esc</kbd>
        <button
          type="button"
          onClick={() => finish()}
          className="flex-none rounded-[10px] px-2 py-2 font-medium text-brand sm:hidden"
        >
          Cancel
        </button>
      </div>

      <div ref={listRef} id={listId} role="listbox" aria-label="Results" className="min-h-0 flex-1 overflow-y-auto p-2">
        {shown.length === 0 && <p className="px-3 py-8 text-center text-muted">Nothing matches “{query.trim()}”</p>}
        {groups.map((group) => (
          <div key={group} role="group" aria-label={group}>
            <div className="px-3 pt-2.5 pb-1.5 text-xs font-medium tracking-[0.04em] text-muted uppercase">{group}</div>
            {shown.map((c, i) =>
              c.group !== group ? null : (
                <div
                  key={c.id}
                  id={`${listId}-${i}`}
                  data-index={i}
                  role="option"
                  aria-selected={i === current}
                  onMouseMove={() => i !== current && setActive(i)}
                  onClick={() => finish(c)}
                  className={`flex h-11 cursor-pointer items-center gap-3 rounded-[10px] px-3 text-ink-strong ${
                    i === current ? "bg-fill" : ""
                  }`}
                >
                  {c.icon ? <c.icon className="flex-none text-ink-strong" /> : <span className="w-[18px] flex-none" />}
                  <span className="min-w-0 flex-1 truncate">{c.label}</span>
                  {c.detail && <span className="flex-none text-muted">{c.detail}</span>}
                </div>
              ),
            )}
          </div>
        ))}
      </div>

      <div className="flex flex-none items-center gap-4 border-t border-line bg-fill-soft px-5 py-3 text-[13px] text-muted max-sm:hidden">
        <span className="flex items-center gap-2">
          <kbd className={kbd}>↑↓</kbd> to move
        </span>
        <span className="flex items-center gap-2">
          <kbd className={kbd}>Enter</kbd> to open
        </span>
      </div>
    </dialog>
  );
}
