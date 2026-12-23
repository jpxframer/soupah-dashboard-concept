"use client";

// Placeholder screens for step 3. Each is replaced when its screen is built.
// Words and counts still come from the state, never typed by hand.

import { holdings } from "@/data/marlowe";
import { reviewItems, summarise } from "@/lib/story";
import { useStory } from "@/lib/use-story";
import { Page, Placeholder } from "@/components/shell/page";

function things(n: number) {
  return `${n} ${n === 1 ? "thing" : "things"}`;
}

const later = (step: number) => `This screen is built in step ${step}.`;

export function OverviewPlaceholder({ view }: { view?: string }) {
  const { state } = useStory();
  const count = summarise(state).review.count;

  if (view === "empty") {
    return (
      <Page title="Overview" subtitle="Add your first statement to see what the family owns">
        <Placeholder title="Empty state">{later(9)}</Placeholder>
      </Page>
    );
  }
  if (view === "loading") {
    return (
      <Page title="Overview" subtitle="Getting the latest figures">
        <Placeholder title="Loading state">{later(9)}</Placeholder>
      </Page>
    );
  }

  return (
    <Page title="Overview" subtitle={`Everything the family owns, ${things(count)} need review`}>
      <Placeholder title="Overview">{later(4)}</Placeholder>
      <Placeholder id="time-to-cash" title="Time to cash" />
      <Placeholder id="who-owns-what" title="Who owns what" />
      <Placeholder id="loans" title="Loans" />
    </Page>
  );
}

export function HoldingsPlaceholder() {
  const { state } = useStory();
  const s = summarise(state);
  return (
    <Page title="Holdings" subtitle={`${s.holdingCount} holdings, ${s.valuedCount} with a value`}>
      <Placeholder title="Holdings">{later(7)}</Placeholder>
    </Page>
  );
}

export function ReviewPlaceholder() {
  const { state } = useStory();
  const items = reviewItems(state);
  return (
    <Page
      title="Review list"
      back={{ href: "/", label: "Overview" }}
      subtitle={`${things(items.length)}, the biggest effect on net worth first`}
    >
      {items.map((r) => (
        <Placeholder key={r.id} id={r.id} title={holdings.find((h) => h.id === r.id)?.name ?? ""} />
      ))}
      <p className="text-muted">{later(8)}</p>
    </Page>
  );
}
