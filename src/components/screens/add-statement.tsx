"use client";

// Add a statement. The demo never touches anyone's files: the only way in is
// the sample statement, read in about three seconds and cancellable.

import { useEffect, useRef, useState } from "react";
import { newStatement, sampleFile } from "@/data/marlowe";
import { Page } from "@/components/shell/page";
import { Button, ButtonLink } from "@/components/ui/button";
import { Card, CardTitle } from "@/components/ui/card";
import { Pill } from "@/components/ui/pill";
import { shortDate } from "@/lib/format";
import { ArrowRightIcon, ClockIcon, DocumentTextIcon, DocumentUploadIcon, TickCircleBoldIcon, Warning2BoldIcon } from "@/lib/icons";
import { addNoteFor, expectedFor, recentFor, statementMessage } from "@/lib/story";
import { useStory } from "@/lib/use-story";

const READING_MS = 3000;
/** When each step finishes, as a share of the reading time. */
const STEP_ENDS = [0.25, 0.6, 1];

export function AddStatement({ forId }: { forId?: string }) {
  const { state, setOpened } = useStory();
  // Opened from Art or the sailing boat on the review list. Anything else shows the normal page.
  const note = addNoteFor(forId);
  const added = state.statement === "added";
  // When reading started on this visit, and the time now. Opened but not
  // started on this visit means it was read before.
  const [reading, setReading] = useState<{ from: number; now: number } | null>(null);
  const sampleButton = useRef<HTMLButtonElement>(null);
  const progress = reading ? Math.min(1, (reading.now - reading.from) / READING_MS) : 1;
  const stillReading = progress < 1;

  const from = reading?.from;
  useEffect(() => {
    if (from === undefined || !stillReading) return;
    const timer = window.setInterval(() => setReading((r) => (r ? { ...r, now: performance.now() } : r)), 100);
    return () => window.clearInterval(timer);
  }, [from, stillReading]);

  const start = () => {
    setOpened(true);
    const now = performance.now();
    setReading({ from: now, now });
  };
  const cancel = () => {
    setReading(null);
    setOpened(false);
    requestAnimationFrame(() => sampleButton.current?.focus());
  };

  return (
    <Page title="Add a statement" back={{ href: "/", label: "Overview" }}>
      {note && (
        <Card aria-labelledby="add-note">
          <div className="flex flex-wrap items-center gap-3">
            <div className="min-w-0 flex-[1_1_280px]">
              <CardTitle>
                <span id="add-note">{note.title}</span>
              </CardTitle>
              <p className="mt-1 text-muted">{note.body}</p>
            </div>
            <ButtonLink href="/review" className="max-sm:basis-full">
              Back to Review list
            </ButtonLink>
          </div>
        </Card>
      )}
      <div className="grid gap-3 lg:grid-cols-[minmax(0,1.9fr)_minmax(0,1fr)]">
        <div className="flex min-w-0 flex-col gap-3">
          <Card className="p-3! max-sm:p-3!">
            <div className="flex flex-col items-center justify-center gap-[18px] rounded-[10px] border-[1.5px] border-dashed border-estimated-sq bg-page px-5 py-11 text-center max-sm:px-4 max-sm:py-8">
              <span className="grid size-[52px] place-items-center rounded-2xl bg-surface text-brand shadow-[0_0_0_1px_var(--color-line),0_1px_2px_rgba(40,40,40,.06)]">
                <DocumentUploadIcon />
              </span>
              {added ? (
                <>
                  <div>
                    <CardTitle>The sample statement is added</CardTitle>
                    <p className="mt-1 text-muted">
                      {statementMessage(state)}. Use Undo in the message, or Restart demo, to try it again.
                    </p>
                  </div>
                  <ButtonLink href="/holdings" className="max-sm:w-full">
                    See holdings
                  </ButtonLink>
                </>
              ) : (
                <>
                  <div>
                    <CardTitle>Try it with a sample statement</CardTitle>
                    <p className="mt-1 text-muted">
                      A capital account from a private fund. This demo never opens files from your computer.
                    </p>
                  </div>
                  <Button
                    ref={sampleButton}
                    variant={state.opened ? "secondary" : "primary"}
                    disabled={state.opened}
                    onClick={start}
                    className="max-sm:w-full"
                  >
                    Use the sample statement
                  </Button>
                </>
              )}
            </div>
          </Card>

          {state.opened && !added && <Reading progress={progress} reading={stillReading} onCancel={cancel} />}
        </div>

        <div className="flex min-w-0 flex-col gap-3">
          <Card>
            <div className="mb-3.5 flex items-baseline justify-between gap-3">
              <CardTitle>Expected next</CardTitle>
              <span className="text-muted">Due</span>
            </div>
            <ul>
              {expectedFor(state).map((e) => (
                <li key={e.id} className="flex items-center gap-3 border-t border-line py-[11px] last:pb-0">
                  <span className="min-w-0 flex-1">
                    <span className="font-medium">{e.holding}</span>
                    <span className="block text-[13px] text-muted">{e.document}</span>
                  </span>
                  {e.due === "Due now" ? (
                    <Pill status="outdated" label="Due now" />
                  ) : e.late ? (
                    <Pill status="disputed" label="Late" />
                  ) : (
                    <span className="text-muted">{e.due}</span>
                  )}
                </li>
              ))}
            </ul>
          </Card>
          <Card className="flex-1">
            <div className="mb-3.5 flex items-baseline justify-between gap-3">
              <CardTitle>Added recently</CardTitle>
              <span className="text-muted">By</span>
            </div>
            <ul>
              {recentFor(state).map((r) => (
                <li key={r.document} className="flex items-center gap-3 border-t border-line py-[11px] last:pb-0">
                  <span className="min-w-0 flex-1">
                    <span className="font-medium">{r.document}</span>
                    <span className="block text-[13px] text-muted">
                      {r.holding}, {r.figures} figures
                    </span>
                  </span>
                  <span className="whitespace-nowrap text-muted">
                    {r.by}, {r.on}
                  </span>
                </li>
              ))}
            </ul>
          </Card>
        </div>
      </div>
    </Page>
  );
}

function Reading({ progress, reading, onCancel }: { progress: number; reading: boolean; onCancel: () => void }) {
  const page = Math.max(1, Math.ceil(progress * newStatement.pages));
  const figuresSoFar = Math.min(sampleFile.figures, Math.floor((progress / STEP_ENDS[1]) * sampleFile.figures));
  const done = STEP_ENDS.map((end) => progress >= end);
  const current = done.indexOf(false);

  const steps = [
    { text: "Found the holding and the date", detail: sampleFile.looksLike },
    { text: "Found the figures", detail: done[1] ? `${sampleFile.figures} figures` : `${figuresSoFar} so far` },
    { text: "Checking that they add up", detail: done[2] ? "1 to confirm" : "Checking" },
  ];
  const lastDone = done.lastIndexOf(true);

  return (
    <Card>
      <div className="mb-3.5 flex items-baseline justify-between gap-3">
        <CardTitle>{reading ? "Reading now" : "Read"}</CardTitle>
        <span className="text-muted">
          {reading ? `Page ${page} of ${newStatement.pages}` : `${newStatement.pages} of ${newStatement.pages} pages`}
        </span>
      </div>
      <div className="flex items-start gap-3 border-t border-line py-[13px]">
        <DocumentTextIcon className="mt-px flex-none text-muted" />
        <span className="min-w-0 flex-1">
          <span className="block font-medium [overflow-wrap:anywhere]">{sampleFile.name}</span>
          <span className="block text-[13px] text-muted">
            Looks like {sampleFile.looksLike}, {shortDate(newStatement.dated)}
          </span>
        </span>
        {reading && <Button onClick={onCancel}>Cancel</Button>}
      </div>
      <span
        role="progressbar"
        aria-label="Reading the statement"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(progress * 100)}
        className="block h-1.5 overflow-hidden rounded-[3px] bg-fill"
      >
        <i
          className="block h-1.5 rounded-[3px] bg-brand motion-safe:transition-[width] motion-safe:duration-100 motion-safe:ease-linear"
          style={{ width: `${progress * 100}%` }}
        />
      </span>
      <ul className="mt-2.5">
        {steps.map((s, i) => (
          <li key={s.text} className="flex items-center gap-2.5 py-[9px]">
            {/* The last step finishes with a figure still to confirm: amber, not a tick. */}
            {i === 2 && done[i] ? (
              <Warning2BoldIcon className="flex-none text-outdated-sq" />
            ) : done[i] ? (
              <TickCircleBoldIcon className="flex-none text-up" />
            ) : (
              <ClockIcon className="flex-none text-muted" />
            )}
            <span className={`flex-1 ${done[i] ? "" : "text-muted"}`}>
              {s.text}
              <span className="sr-only">{i === 2 && done[i] ? ", one figure to confirm" : done[i] ? ", done" : i === current ? ", in progress" : ", next"}</span>
            </span>
            <span className="text-right text-muted">{done[i] || i === current ? s.detail : "Next"}</span>
          </li>
        ))}
      </ul>
      {/* Screen readers hear each step as it finishes. */}
      <p aria-live="polite" className="sr-only">
        {lastDone >= 0 ? `${steps[lastDone].text}. ${lastDone === 2 ? "Ready to check." : ""}` : ""}
      </p>
      <div className="mt-2 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4">
        <span className="flex-[1_1_200px] text-muted">
          {reading
            ? "You can start checking while it reads. Nothing changes until you add it."
            : "One figure needs you to confirm it. Nothing changes until you add it."}
        </span>
        <ButtonLink href="/add/check" variant={reading ? "secondary" : "primary"} className="max-sm:w-full">
          Check the figures
          <ArrowRightIcon className="flex-none" />
        </ButtonLink>
      </div>
    </Card>
  );
}
