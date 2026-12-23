"use client";

// Placeholder screens for step 3. Each is replaced when its screen is built.
// Words and counts still come from the state, never typed by hand.

import { holdings } from "@/data/marlowe";
import { money } from "@/lib/format";
import { holdingsFor, reviewItems, summarise } from "@/lib/story";
import { useStory } from "@/lib/use-story";
import { Page, Placeholder } from "@/components/shell/page";

function things(n: number) {
  return `${n} ${n === 1 ? "thing" : "things"}`;
}

const later = (step: number) => `This screen is built in step ${step}.`;

/** The empty and loading views of the Overview, until step 9. */
export function OverviewPlaceholder({ view }: { view: "empty" | "loading" }) {
  if (view === "empty") {
    return (
      <Page title="Overview" subtitle="Add your first statement to see what the family owns">
        <Placeholder title="Empty state">{later(9)}</Placeholder>
      </Page>
    );
  }
  return (
    <Page title="Overview" subtitle="Getting the latest figures">
      <Placeholder title="Loading state">{later(9)}</Placeholder>
    </Page>
  );
}

export function HoldingsPlaceholder() {
  const { state } = useStory();
  const s = summarise(state);
  const funds = holdingsFor(state).find((h) => h.id === "privateFunds")!;
  return (
    <Page title="Holdings" subtitle={`${s.holdingCount} holdings, ${s.valuedCount} with a value`}>
      <Placeholder title="Holdings">
        {later(7)} Until then: Private funds {money(funds.value)}
        {funds.was !== undefined ? `, was ${money(funds.was)}` : ""}.
      </Placeholder>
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
