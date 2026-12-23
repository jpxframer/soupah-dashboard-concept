"use client";

// Check the figures. The page on the left and what Soupah read on the right
// point at each other: pick a line on either side and both light up.

import { useId, useState } from "react";
import { useRouter } from "next/navigation";
import { holdings, newStatement } from "@/data/marlowe";
import { Page } from "@/components/shell/page";
import { useToast } from "@/components/shell/toast";
import { Button, ButtonLink } from "@/components/ui/button";
import { Card, CardTitle } from "@/components/ui/card";
import { Pill } from "@/components/ui/pill";
import { longDate, pounds } from "@/lib/format";
import { ArrowRightIcon, TickCircleBoldIcon, Warning2BoldIcon } from "@/lib/icons";
import {
  changeLine,
  checkMessage,
  pageLines,
  readRows,
  statementEffects,
  statementMessage,
  type LineId,
  type StoryState,
} from "@/lib/story";
import { useStory } from "@/lib/use-story";

const owner = holdings.find((h) => h.id === newStatement.holding)!.owner;

export function CheckFigures() {
  const { state, setStatement } = useStory();
  const router = useRouter();
  const toast = useToast();
  const checkId = useId();
  const [distributions, setDistributions] = useState<number | null>(null);
  const [selected, setSelected] = useState<LineId | null>(null);

  if (state.statement === "added") {
    return (
      <Shell>
        <NextStep
          title="This statement is already added"
          text={`${statementMessage(state)}. To check it again, use Undo in the message or Restart demo.`}
          href="/holdings"
          action="See holdings"
        />
      </Shell>
    );
  }
  if (!state.opened) {
    return (
      <Shell>
        <NextStep
          title="Nothing to check yet"
          text="Open the sample statement first. Soupah reads it, then you check its figures here."
          href="/add"
          action="Use the sample statement"
        />
      </Shell>
    );
  }

  const check = checkMessage(distributions);
  // The faint line is amber until confirmed, red while the total does not add
  // up, and only green, like any picked line, once it adds up.
  const tone = (id: LineId) => {
    if (id === "distributions" && distributions === null) return "bg-outdated-bg";
    if (id === "distributions" && check.kind === "gap") return "bg-disputed-bg";
    return selected === id ? "bg-brand-soft" : "hover:bg-fill-soft";
  };
  const pick = (id: LineId) => setSelected((s) => (s === id ? null : id));
  const choose = (amount: number) => {
    setDistributions(amount);
    setSelected("distributions");
  };
  const add = () => {
    const after: StoryState = { ...state, statement: "added" };
    const text = statementMessage(state);
    const detail = changeLine(state, after);
    setStatement("added");
    router.push("/holdings");
    toast({ text, detail, onUndo: () => setStatement("none"), focus: true, path: "/holdings" });
  };

  return (
    <Shell
      actions={
        <div className="flex gap-2 max-sm:w-full max-sm:*:flex-1">
          <ButtonLink href="/add">Cancel</ButtonLink>
          <Button variant="primary" disabled={check.kind !== "ok"} aria-describedby={checkId} onClick={add}>
            Add to holdings
          </Button>
        </div>
      }
    >
      <div className="grid gap-3 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]">
        <Card className="flex flex-col overflow-hidden p-0! sm:p-0!">
          <div className="flex items-baseline justify-between gap-3 border-b border-line px-5 py-3.5 max-sm:px-4">
            <CardTitle>The page</CardTitle>
            <span className="text-muted">
              Page {newStatement.page} of {newStatement.pages}
            </span>
          </div>
          <div className="flex flex-1 justify-center bg-fill-soft p-6 max-sm:p-3.5">
            <div className="w-full max-w-[520px] rounded bg-surface px-9 py-10 shadow-[0_0_0_1px_var(--color-line),0_10px_24px_rgba(0,0,0,.06)] max-sm:px-5 max-sm:py-[26px]">
              <p className="text-base font-medium">{newStatement.manager}</p>
              <p className="mt-0.5 text-muted">{newStatement.title}</p>
              <PageLine id="header" selected={selected} tone={tone("header")} onPick={pick} className="mt-[18px] mb-[22px] rounded-b-none border-b border-ink pt-2! pb-3.5!">
                <span>{owner}</span>
                <span>{longDate(newStatement.dated)}</span>
              </PageLine>
              {pageLines().map((line) => (
                <PageLine
                  key={line.id}
                  id={line.id}
                  selected={selected}
                  onPick={pick}
                  tone={tone(line.id)}
                  className={line.strong ? "font-semibold" : ""}
                  label={line.faint ? `${line.label}, faint and hard to read` : undefined}
                >
                  <span>{line.label}</span>
                  <span aria-hidden={line.faint} className={line.faint ? "text-muted blur-[1.7px]" : ""}>
                    {line.amount}
                  </span>
                </PageLine>
              ))}
              <p className="mt-10 text-[13px] text-muted">All amounts in pounds sterling. Unaudited.</p>
            </div>
          </div>
        </Card>

        <div className="flex min-w-0 flex-col gap-3">
          <Card>
            <div className="mb-3.5 flex items-center justify-between gap-3">
              <CardTitle>What Soupah read</CardTitle>
              <Pill
                status={check.kind === "ok" ? "verified" : check.kind === "gap" ? "disputed" : "outdated"}
                label={check.pill}
              />
            </div>
            {readRows(distributions).map((row) => (
              <div key={row.label} className="border-t border-line">
                <button
                  type="button"
                  aria-pressed={selected === row.id}
                  onClick={() => pick(row.id)}
                  className={`-mx-2.5 flex min-h-[42px] w-[calc(100%+20px)] items-center gap-3 rounded-lg px-2.5 text-left max-md:min-h-11 ${
                    tone(row.id)
                  }`}
                >
                  <span className="flex-1 text-muted">{row.label}</span>
                  <span className="font-medium">{row.value}</span>
                </button>
                {row.id === "distributions" && (
                  <div className="-mx-2.5 mb-2.5 rounded-xl bg-outdated-bg px-3.5 pt-3 pb-3.5">
                    <p id={`${checkId}-q`} className="mb-3 text-outdated">
                      The print is faint here. Which one is on the page?
                    </p>
                    <div role="group" aria-labelledby={`${checkId}-q`} className="flex gap-2">
                      {newStatement.distributionsOptions.map((amount) => (
                        <Button
                          key={amount}
                          aria-pressed={distributions === amount}
                          onClick={() => choose(amount)}
                          className={`flex-1 ${distributions === amount ? "ring-2 ring-brand" : ""}`}
                        >
                          {pounds(amount)}
                        </Button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ))}
            <p
              id={checkId}
              aria-live="polite"
              className={`mt-1.5 flex items-start gap-2.5 rounded-xl px-3.5 py-3 ${
                check.kind === "ok"
                  ? "bg-verified-bg text-verified"
                  : check.kind === "gap"
                    ? "bg-disputed-bg text-disputed"
                    : "bg-fill-soft text-estimated"
              }`}
            >
              {check.kind === "ok" && <TickCircleBoldIcon className="mt-px flex-none" />}
              {check.kind === "gap" && <Warning2BoldIcon className="mt-px flex-none" />}
              <span>{check.text}</span>
            </p>
          </Card>

          <Card>
            <CardTitle className="mb-3">What this will change</CardTitle>
            <dl>
              {statementEffects(state).map((row) => (
                <div key={row.label} className="flex items-center gap-2 border-t border-line py-2.5">
                  <dt className="flex-1 text-muted">{row.label}</dt>
                  <dd className="flex items-center gap-2">
                    <span className="text-muted">{row.before}</span>
                    <ArrowRightIcon size={16} className="text-muted" />
                    <span className="sr-only">to</span>
                    <span className="font-medium">{row.after}</span>
                  </dd>
                </div>
              ))}
            </dl>
          </Card>
        </div>
      </div>
    </Shell>
  );
}

function Shell({ actions, children }: { actions?: React.ReactNode; children: React.ReactNode }) {
  // On phone the two buttons sit in a bar fixed to the bottom instead of the header.
  return (
    <Page title="Check the figures" back={{ href: "/add", label: "Add a statement" }} actions={actions && <div className="max-sm:hidden">{actions}</div>} phoneBar={actions}>
      {children}
    </Page>
  );
}

function NextStep({ title, text, href, action }: { title: string; text: string; href: string; action: string }) {
  return (
    <Card className="flex flex-col items-start gap-3">
      <CardTitle>{title}</CardTitle>
      <p className="text-muted">{text}</p>
      <ButtonLink href={href} variant="primary" className="max-sm:w-full">
        {action}
      </ButtonLink>
    </Card>
  );
}

function PageLine({
  id,
  selected,
  onPick,
  tone,
  label,
  className = "",
  children,
}: {
  id: LineId;
  selected: LineId | null;
  onPick: (id: LineId) => void;
  tone: string;
  label?: string;
  className?: string;
  children: React.ReactNode;
}) {
  const on = selected === id;
  return (
    <button
      type="button"
      aria-pressed={on}
      aria-label={label}
      onClick={() => onPick(id)}
      className={`-mx-2.5 flex w-[calc(100%+20px)] justify-between gap-3 rounded-[7px] px-2.5 py-[11px] text-left ${
        tone
      } ${className}`}
    >
      {children}
    </button>
  );
}
