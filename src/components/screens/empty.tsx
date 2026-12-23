"use client";

// The empty state: the app for a family that has added nothing yet. It sits
// beside the demo's choices, so leaving it brings everything back as it was.
// /?view=empty turns it on, and the plain Overview address turns it off; every
// other page follows it, so none shows the Marlowe figures meanwhile.

import { useRouter } from "next/navigation";
import type { ReactNode } from "react";
import { startingStatements, statusMeanings } from "@/data/marlowe";
import { DocumentTextIcon, DocumentUploadIcon } from "@/lib/icons";
import { useStory } from "@/lib/use-story";
import { Page } from "@/components/shell/page";
import { Button } from "@/components/ui/button";
import { Card, CardTitle } from "@/components/ui/card";
import { Pill } from "@/components/ui/pill";

/** The Overview's address while the demo is empty. */
export const EMPTY_HREF = "/?view=empty";

/** Leave the empty state. On the Overview, show the demo's Overview in its place. */
export function useLeaveEmpty() {
  const { setEmpty } = useStory();
  const router = useRouter();
  return (to?: string) => {
    setEmpty(false);
    if (to) router.push(to);
    else if (location.pathname === "/") router.replace("/");
  };
}

/** Wraps a page: while the demo is empty, shows that page's empty version instead. */
export function UnlessEmpty({ page, children }: { page: EmptyPage; children: ReactNode }) {
  const { state } = useStory();
  return state.empty ? <EmptyScreen page={page} /> : children;
}

const stats = [
  { label: "Net worth", detail: "What you own, less loans" },
  { label: "Everything owned", detail: "Every holding added up" },
  { label: "Loans", detail: "What the family has borrowed" },
  { label: "Cash within a month", detail: "What you could reach quickly" },
];

export function EmptyOverview() {
  const leave = useLeaveEmpty();
  return (
    <Page title="Overview" subtitle="Add your first statement to see what the family owns">
      <div className="grid gap-3 lg:grid-cols-[minmax(0,1.9fr)_minmax(0,1fr)]">
        <Card className="flex p-3! max-sm:p-3!">
          <div className="flex flex-1 flex-col items-center justify-center gap-[18px] rounded-[10px] border-[1.5px] border-dashed border-estimated-sq bg-page px-5 py-11 text-center max-sm:px-4 max-sm:py-8">
            <span className="grid size-[52px] place-items-center rounded-2xl bg-surface text-brand shadow-[0_0_0_1px_var(--color-line),0_1px_2px_rgba(40,40,40,.06)]">
              <DocumentUploadIcon />
            </span>
            <div>
              <CardTitle>Add your first statement</CardTitle>
              <p className="mt-1 text-muted">
                This demo has one sample statement, and it belongs to the Marlowe family. Using it takes you back to
                their figures, with your choices as you left them.
              </p>
            </div>
            <div className="flex flex-wrap justify-center gap-2 self-stretch">
              <Button variant="primary" className="max-sm:basis-full" onClick={() => leave("/add")}>
                Use the sample statement
              </Button>
              <Button className="max-sm:basis-full" onClick={() => leave()}>
                Back to the demo
              </Button>
            </div>
          </div>
        </Card>
        <Card>
          <CardTitle className="mb-3.5">Good ones to start with</CardTitle>
          {startingStatements.map((s) => (
            <div key={s.document} className="flex items-center gap-3 border-t border-line py-[13px]">
              <DocumentTextIcon className="flex-none text-muted" />
              <span className="min-w-0 flex-1">
                <span className="font-medium">{s.document}</span>
                <span className="block text-[13px] text-muted">{s.fills}</span>
              </span>
            </div>
          ))}
        </Card>
      </div>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {stats.map((s) => (
          <Card key={s.label} className="flex flex-col gap-2">
            <h2 className="leading-[1.3] text-muted">{s.label}</h2>
            <p className="figure text-estimated-sq">
              <span aria-hidden="true">£–</span>
              <span className="sr-only">No figure yet</span>
            </p>
            <p className="text-muted">{s.detail}</p>
          </Card>
        ))}
      </div>

      <Card>
        <CardTitle className="mb-[18px]">How Soupah marks each figure</CardTitle>
        <div className="grid gap-6 max-sm:gap-0 sm:grid-cols-2 lg:grid-cols-4">
          {statusMeanings.map((m) => (
            <div key={m.status} className="max-sm:border-t max-sm:border-line max-sm:py-3.5 max-sm:first:border-0 max-sm:first:pt-0 max-sm:last:pb-0">
              <Pill status={m.status} />
              <p className="mt-2.5 text-muted">{m.meaning}</p>
            </div>
          ))}
        </div>
      </Card>
    </Page>
  );
}

export type EmptyPage = "holdings" | "review" | "changes" | "add" | "check";

const screens: Record<EmptyPage, { title: string; heading: string; body: string }> = {
  holdings: {
    title: "Holdings",
    heading: "No holdings yet",
    body: "Holdings appear here once a statement is added.",
  },
  review: {
    title: "Review list",
    heading: "Nothing to review yet",
    body: "Figures that need checking appear here once there are some.",
  },
  changes: {
    title: "What changed",
    heading: "Nothing to compare yet",
    body: "This page shows how net worth moved since October, once there are figures to compare.",
  },
  add: {
    title: "Add a statement",
    heading: "The sample statement is for the Marlowe family",
    body: "This demo has one sample statement, and it belongs to the Marlowe family, so it cannot be added to a family with nothing yet. Go back to the demo to try it.",
  },
  check: {
    title: "Check the figures",
    heading: "The sample statement is for the Marlowe family",
    body: "This demo has one sample statement, and it belongs to the Marlowe family, so there is nothing to check for a family with nothing yet. Go back to the demo to try it.",
  },
};

/** A page while the demo is empty: what would be here, and the way back. */
function EmptyScreen({ page }: { page: EmptyPage }) {
  const leave = useLeaveEmpty();
  const s = screens[page];
  return (
    <Page title={s.title} back={{ href: EMPTY_HREF, label: "Overview" }}>
      <Card>
        <CardTitle>{s.heading}</CardTitle>
        <p className="mt-1 text-muted">{s.body}</p>
        <p className="mt-1 text-muted">You are seeing the empty state. Your choices in the demo are kept.</p>
        <div className="mt-4 flex flex-wrap gap-2">
          <Button variant="primary" className="max-sm:basis-full" onClick={() => leave()}>
            Back to the demo
          </Button>
        </div>
      </Card>
    </Page>
  );
}
