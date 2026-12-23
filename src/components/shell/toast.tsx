"use client";

// One short message at a time, with Undo. It closes by itself after 8 seconds
// (paused while a mouse is over it, or while you use the keyboard and focus is
// inside it), and when you
// move to another page. Above 900px it sits just under the page header, so it
// never covers the header buttons; at 900px and below it sits at the bottom.

import { usePathname } from "next/navigation";
import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { AddIcon, TickCircleBoldIcon } from "@/lib/icons";
import { Button } from "@/components/ui/button";

const SHOW_MS = 8000;

// How the person last acted: with keys, or with a mouse, pen or finger.
// The browser's own :focus-visible guess also counts focus that the app moves
// by itself after a click, which would hold the message open for good.
let lastInput: "keyboard" | "pointer" = "pointer";
let watching = false;
function watchInput() {
  if (watching) return;
  watching = true;
  window.addEventListener("keydown", () => (lastInput = "keyboard"), true);
  window.addEventListener("pointerdown", () => (lastInput = "pointer"), true);
}

interface Message {
  id: number;
  text: string;
  /** A second, quieter line. */
  detail?: string;
  onUndo?: () => void;
  /** Move focus to the message, for when the button that started it is gone. */
  focus?: boolean;
  /** The page the message belongs to. Give it when the message arrives with a page change. */
  path?: string;
}

const ToastContext = createContext<(m: Omit<Message, "id">) => void>(() => {});

/** Show a short message, with Undo. */
export function useToast() {
  return useContext(ToastContext);
}

export function ToastProvider({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const [message, setMessage] = useState<Message | null>(null);
  const next = useRef(0);
  const show = useCallback(
    (m: Omit<Message, "id">) => setMessage({ ...m, path: m.path ?? window.location.pathname, id: ++next.current }),
    [],
  );
  const close = useCallback(() => setMessage(null), []);
  useEffect(watchInput, []);

  // Leaving the page the message belongs to closes it. A message on its way
  // to another page waits until that page is showing.
  const [arrived, setArrived] = useState<number | null>(null);
  if (message && pathname === message.path && arrived !== message.id) setArrived(message.id);
  if (message && arrived === message.id && pathname !== message.path) {
    setMessage(null);
    setArrived(null);
  }
  const here = message !== null && arrived === message.id;

  return (
    <ToastContext.Provider value={show}>
      {children}
      <ToastSpot>{message && here && <Toast key={message.id} message={message} onClose={close} />}</ToastSpot>
    </ToastContext.Provider>
  );
}

/** Where the message sits: under the page header above 900px, at the bottom below. */
function ToastSpot({ children }: { children: ReactNode }) {
  const [top, setTop] = useState<number | null>(null);
  const pathname = usePathname();

  useEffect(() => {
    const wide = window.matchMedia("(min-width: 901px)");
    const header = document.querySelector("main > header");
    const place = () => setTop(wide.matches && header ? header.getBoundingClientRect().bottom + 12 : null);
    place();
    const observer = new ResizeObserver(place);
    if (header) observer.observe(header);
    wide.addEventListener("change", place);
    window.addEventListener("resize", place);
    return () => {
      observer.disconnect();
      wide.removeEventListener("change", place);
      window.removeEventListener("resize", place);
    };
  }, [pathname]);

  return (
    <div
      role="status"
      aria-live="polite"
      style={top === null ? undefined : { top }}
      className="pointer-events-none fixed inset-x-0 bottom-[calc(12px+env(safe-area-inset-bottom))] z-30 flex justify-center px-3 md:bottom-auto md:left-[264px]"
    >
      {children}
    </div>
  );
}

function Toast({ message, onClose }: { message: Message; onClose: () => void }) {
  const undoRef = useRef<HTMLButtonElement>(null);
  const boxRef = useRef<HTMLDivElement>(null);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const paused = hovered || focused;
  // The countdown carries on where it stopped after a pause.
  const left = useRef(SHOW_MS);

  useEffect(() => {
    if (message.focus) (undoRef.current ?? boxRef.current)?.focus({ preventScroll: true });
  }, [message.focus]);

  // Closing by itself must not strand keyboard focus either.
  const expire = useRef(onClose);
  useEffect(() => {
    expire.current = () => closeAndRefocus(boxRef.current, onClose);
  });
  useEffect(() => {
    if (paused) return;
    const started = performance.now();
    const timer = window.setTimeout(() => expire.current(), left.current);
    return () => {
      window.clearTimeout(timer);
      left.current = Math.max(0, left.current - (performance.now() - started));
    };
  }, [paused]);

  const closeKeepingFocus = (after?: () => void) => closeAndRefocus(boxRef.current, onClose, after);

  return (
    <div
      ref={boxRef}
      tabIndex={-1}
      // Only a real mouse pauses it: on a phone the message can appear right under
      // the finger that tapped, and that must not hold it open.
      onPointerEnter={(e) => setHovered(e.pointerType === "mouse")}
      onPointerLeave={() => setHovered(false)}
      // Focus inside pauses it only while the keyboard is in use. Focus the app
      // moves here after a click or a tap does not.
      onFocus={() => setFocused(lastInput === "keyboard")}
      onKeyDown={() => setFocused(true)}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setFocused(false);
      }}
      className="pointer-events-auto flex w-[400px] max-w-full items-center gap-3 rounded-2xl bg-surface py-2.5 pr-2 pl-4 shadow-[0_0_0_1px_var(--color-line),0_14px_34px_rgba(0,0,0,.14)] outline-none motion-safe:animate-[toast-in_160ms_ease-out] md:w-[480px]"
    >
      <TickCircleBoldIcon className="flex-none text-up" />
      <span className="min-w-0 flex-1">
        <span className="block font-medium">{message.text}</span>
        {message.detail && <span className="block text-[13px] text-muted">{message.detail}</span>}
      </span>
      {message.onUndo && (
        <Button ref={undoRef} onClick={() => closeKeepingFocus(message.onUndo)}>
          Undo
        </Button>
      )}
      <button
        type="button"
        aria-label="Dismiss"
        onClick={() => closeKeepingFocus()}
        className="grid size-8 flex-none place-items-center rounded-lg text-muted hover:bg-fill max-md:size-11"
      >
        <AddIcon className="rotate-45" />
      </button>
    </div>
  );
}

/** Close a message. If it had focus, put focus somewhere useful, without scrolling. */
function closeAndRefocus(box: HTMLElement | null, onClose: () => void, after?: () => void) {
  const hadFocus = box?.contains(document.activeElement);
  onClose();
  after?.();
  if (hadFocus) {
    requestAnimationFrame(() =>
      (
        document.querySelector<HTMLElement>("[data-choose-value]") ?? document.querySelector<HTMLElement>("main h1")
      )?.focus({ preventScroll: true }),
    );
  }
}
