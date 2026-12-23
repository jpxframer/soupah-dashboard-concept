"use client";

// Placeholder screens for step 3. Each is replaced when its screen is built.
// Words and counts still come from the state, never typed by hand.

import { Page, Placeholder } from "@/components/shell/page";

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
