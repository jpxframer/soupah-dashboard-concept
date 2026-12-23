"use client";

import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { AddIcon, TickCircleBoldIcon } from "@/lib/icons";
import { Button } from "@/components/ui/button";

interface Message {
  id: number;
  text: string;
  /** A second, quieter line. */
  detail?: string;
  onUndo?: () => void;
  /** Move focus to the message, for when the button that started it is gone. */
  focus?: boolean;
}

const ToastContext = createContext<(m: Omit<Message, "id">) => void>(() => {});

/** Show a short message at the top, with Undo. */
export function useToast() {
  return useContext(ToastContext);
}

export function ToastProvider({ children }: { children: ReactNode }) {
  const [message, setMessage] = useState<Message | null>(null);
  const next = useRef(0);
  const show = useCallback((m: Omit<Message, "id">) => setMessage({ ...m, id: ++next.current }), []);

  return (
    <ToastContext.Provider value={show}>
      {children}
      <div
        role="status"
        aria-live="polite"
        className="pointer-events-none fixed inset-x-0 top-[22px] z-30 flex justify-center px-3 md:left-[264px]"
      >
        {message && <Toast key={message.id} message={message} onClose={() => setMessage(null)} />}
      </div>
    </ToastContext.Provider>
  );
}

function Toast({ message, onClose }: { message: Message; onClose: () => void }) {
  const undoRef = useRef<HTMLButtonElement>(null);
  const boxRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (message.focus) (undoRef.current ?? boxRef.current)?.focus({ preventScroll: true });
  }, [message.focus]);

  // When the message goes while it has focus, put focus somewhere useful.
  const closeKeepingFocus = (after?: () => void) => {
    const hadFocus = boxRef.current?.contains(document.activeElement);
    onClose();
    after?.();
    if (hadFocus) {
      requestAnimationFrame(() =>
        (document.querySelector<HTMLElement>("[data-choose-value]") ?? document.querySelector<HTMLElement>("main h1"))?.focus({ preventScroll: true }),
      );
    }
  };

  return (
    <div
      ref={boxRef}
      tabIndex={-1}
      className="pointer-events-auto flex w-[400px] max-w-full items-center gap-3 rounded-2xl bg-surface py-2.5 pr-2 pl-4 shadow-[0_0_0_1px_var(--color-line),0_14px_34px_rgba(0,0,0,.14)] outline-none motion-safe:animate-[toast-in_160ms_ease-out] md:w-[380px]"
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
