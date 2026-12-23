"use client";

// The Choose a value panel for Harbour House. It opens from every
// "Choose a value" button, saves only with the main button, and offers Undo.

import { createContext, useCallback, useContext, useEffect, useId, useRef, useState, type ReactNode } from "react";
import { Pill } from "@/components/ui/pill";
import { Button } from "@/components/ui/button";
import { AddIcon, ArrowRightIcon } from "@/lib/icons";
import { money, pounds } from "@/lib/format";
import {
  harbourButton,
  harbourEffects,
  harbourGapSentence,
  harbourMessage,
  harbourOptions,
  holdingsFor,
  changeLine,
  REASON_LIMIT,
  type HarbourChoice,
  type StoryState,
} from "@/lib/story";
import { revealNextChange } from "@/lib/use-reveal";
import { harbourValues } from "@/data/marlowe";
import { useStory } from "@/lib/use-story";
import { getScroller } from "./scroll";
import { useToast } from "./toast";

const ChooseContext = createContext<(opener: HTMLElement | null) => void>(() => {});

/** Open the panel. Pass the button that opened it, so focus can go back to it. */
export function useChooseValue() {
  return useContext(ChooseContext);
}

export function ChooseValueProvider({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const opener = useRef<HTMLElement | null>(null);

  const show = useCallback((el: HTMLElement | null) => {
    opener.current = el;
    setOpen(true);
  }, []);

  return (
    <ChooseContext.Provider value={show}>
      {children}
      {open && <ChooseValuePanel opener={opener} onClose={() => setOpen(false)} />}
    </ChooseContext.Provider>
  );
}

function ChooseValuePanel({
  opener,
  onClose,
}: {
  opener: React.RefObject<HTMLElement | null>;
  onClose: () => void;
}) {
  const { state, setHarbour } = useStory();
  const toast = useToast();
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const changesId = useId();
  const [choice, setChoice] = useState<HarbourChoice>(state.harbour === "open" ? "lender" : state.harbour);
  const [reason, setReason] = useState(state.reason ?? "");
  const harbour = holdingsFor(state).find((h) => h.id === "harbour")!;

  // Open as a modal: everything behind it is out of reach, and the page
  // behind doesn't scroll.
  useEffect(() => {
    const dialog = ref.current!;
    dialog.showModal();
    const scroller = getScroller();
    const before = { body: document.body.style.overflow, panel: scroller?.style.overflow };
    document.body.style.overflow = "hidden";
    if (scroller) scroller.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = before.body;
      if (scroller) scroller.style.overflow = before.panel ?? "";
    };
  }, []);

  const close = (saved?: HarbourChoice) => {
    const previous = state.harbour;
    ref.current?.close();
    onClose();
    const back = opener.current;
    if (saved === undefined) {
      requestAnimationFrame(() => back?.focus());
      return;
    }
    // Nothing to show moving when the choice stays the same.
    if (saved !== previous) revealNextChange();
    setHarbour(saved, reason);
    const after: StoryState = { ...state, harbour: saved };
    // After saving, the button may have left the page with its review item.
    requestAnimationFrame(() => {
      const stillThere = back?.isConnected && back.getClientRects().length > 0;
      if (stillThere) back.focus();
      toast({
        text: harbourMessage(saved),
        detail: changeLine(state, after),
        onUndo:
          saved === previous
            ? undefined
            : () => {
                revealNextChange();
                setHarbour(previous);
              },
        focus: !stillThere,
      });
    });
  };

  const options = harbourOptions(state);
  const effects = harbourEffects(state, choice);
  const { lender, appraisal } = harbourValues;

  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      onCancel={(e) => {
        e.preventDefault();
        close();
      }}
      onMouseDown={(e) => {
        // A click on the dimmed page outside the panel.
        if (e.target !== ref.current) return;
        const r = ref.current.getBoundingClientRect();
        const inside = e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom;
        if (!inside) close();
      }}
      className="fixed inset-auto top-3 right-3 bottom-3 m-0 flex h-auto max-h-none w-[520px] max-w-[calc(100vw-24px)] flex-col overflow-hidden rounded-3xl border-0 bg-surface p-0 text-ink shadow-[0_24px_60px_rgba(0,0,0,.18)] backdrop:bg-[rgba(18,18,18,.32)] motion-safe:animate-[panel-in_200ms_ease-out] max-sm:inset-0 max-sm:max-w-none max-sm:w-full max-sm:h-full max-sm:rounded-none max-sm:motion-safe:animate-[fade-in_160ms_ease-out]"
    >
      <header className="flex flex-none items-center gap-3 border-b border-line py-[18px] pr-4 pl-6 max-sm:pl-4">
        <div className="min-w-0 flex-1">
          <h2 id={titleId} className="text-lg leading-snug font-medium tracking-[-0.02em]">
            Choose a value
          </h2>
          <p className="text-muted">Harbour House</p>
        </div>
        <Pill status={harbour.status} />
        <button
          type="button"
          aria-label="Close"
          onClick={() => close()}
          className="grid size-11 flex-none place-items-center rounded-[10px] text-muted hover:bg-fill"
        >
          <AddIcon className="rotate-45" />
        </button>
      </header>

      <div className="flex min-h-0 flex-1 flex-col gap-6 overflow-y-auto px-6 py-[22px] [scrollbar-color:var(--color-estimated-sq)_transparent] [scrollbar-width:thin] max-sm:px-4">
        <section>
          <h3 className="text-base font-semibold tracking-[-0.02em]">{harbourGapSentence()}</h3>
          <div
            role="img"
            aria-label={`Lender valuation ${money(lender.value)}, appraisal ${money(appraisal.value)}`}
            className="relative mt-4 h-[62px] text-[13px]"
          >
            <span className="absolute inset-x-0 top-[6px] h-1.5 rounded-full bg-fill" />
            <span className="absolute top-[6px] right-1/4 left-1/4 h-1.5 bg-disputed-sq/40" />
            <Dot at="25%" className="bg-brand" />
            <Dot at="75%" className="bg-estimated-sq" />
            <Label at="25%" name="Lender" value={money(lender.value)} />
            <Label at="75%" name="Appraisal" value={money(appraisal.value)} />
          </div>
        </section>

        <fieldset>
          <legend className="mb-3 font-medium">Which one should Soupah use?</legend>
          <div className="flex flex-col gap-2.5">
            {options.map((o) => (
              <label
                key={o.choice}
                className="block cursor-pointer rounded-[14px] p-4 ring-1 ring-line has-checked:ring-2 has-checked:ring-brand has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-brand"
              >
                <span className="flex items-start gap-3">
                  <input
                    type="radio"
                    name="harbour-value"
                    value={o.choice}
                    checked={choice === o.choice}
                    onChange={() => setChoice(o.choice)}
                    className="mt-[3px] size-4 flex-none accent-brand focus-visible:outline-none"
                  />
                  <span className="min-w-0 flex-1">
                    <span className="flex justify-between gap-3 font-medium">
                      <span>{o.title}</span>
                      {o.value !== null && <span>{money(o.value)}</span>}
                    </span>
                    <span className="block text-muted">{o.detail}</span>
                  </span>
                </span>
                {o.document && choice === o.choice && (
                  <span className="mt-3 ml-7 block rounded-[10px] bg-fill-soft px-5 pt-3 pb-2.5 max-sm:px-3">
                    <span className="block text-[13px] text-muted">
                      {o.document.source}, page {o.document.page}
                    </span>
                    <span className="-mx-2 mt-2 flex justify-between gap-3 rounded-[7px] bg-brand-soft p-2 font-medium text-brand">
                      <span>{o.document.label}</span>
                      <span>{pounds(o.document.amount)}</span>
                    </span>
                  </span>
                )}
              </label>
            ))}
          </div>
        </fieldset>

        <section aria-labelledby={changesId}>
          <h3 id={changesId} className="mb-1 text-base font-semibold tracking-[-0.02em]">
            What changes
          </h3>
          <dl aria-live="polite">
            {effects.map((row) => (
              <div key={row.label} className="flex items-center gap-3 border-t border-line py-2.5">
                <dt className="flex-1 text-muted">{row.label}</dt>
                <dd className="flex items-center gap-2">
                  {row.before === row.after ? (
                    <span className="font-medium">{row.after}</span>
                  ) : (
                    <>
                      <span className="text-muted">{row.before}</span>
                      <ArrowRightIcon size={16} className="text-muted" />
                      <span className="sr-only">to</span>
                      <span className="font-medium">{row.after}</span>
                    </>
                  )}
                </dd>
              </div>
            ))}
          </dl>
        </section>

        <div>
          <label htmlFor="harbour-reason" className="font-medium">
            Reason <span className="font-normal text-muted">(optional)</span>
          </label>
          <textarea
            id="harbour-reason"
            rows={2}
            placeholder="Why you chose this value"
            maxLength={REASON_LIMIT}
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            aria-describedby="harbour-reason-note"
            className="mt-2 block w-full resize-y rounded-[10px] px-3 py-2.5 ring-1 ring-line placeholder:text-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
          />
          <p id="harbour-reason-note" className="mt-2 flex justify-between gap-3 text-[13px] text-muted">
            <span>Shown on What changed, next to your choice.</span>
            <span aria-hidden="true">
              {reason.length}/{REASON_LIMIT}
            </span>
          </p>
        </div>
      </div>

      <footer className="flex flex-none justify-end gap-2 border-t border-line px-6 py-4 max-sm:px-4 max-sm:[&>*]:flex-1">
        <Button onClick={() => close()} className="h-11">
          Cancel
        </Button>
        <Button variant="primary" onClick={() => close(choice)} className="h-11">
          {harbourButton(choice)}
        </Button>
      </footer>
    </dialog>
  );
}

function Dot({ at, className }: { at: string; className: string }) {
  return (
    <span
      style={{ left: at }}
      className={`absolute top-0 size-[18px] -translate-x-1/2 rounded-md ring-2 ring-surface ${className}`}
    />
  );
}

function Label({ at, name, value }: { at: string; name: string; value: string }) {
  return (
    <span style={{ left: at }} className="absolute top-[24px] -translate-x-1/2 text-center leading-tight whitespace-nowrap">
      <span className="block text-muted">{name}</span>
      <span className="block font-medium">{value}</span>
    </span>
  );
}
