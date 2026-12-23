"use client";

// What moved net worth since October. Everything comes from the two choices.

import { octoberNetWorth } from "@/data/marlowe";
import { Page } from "@/components/shell/page";
import { Card, CardTitle } from "@/components/ui/card";
import { change, longDate, money, pounds, shortDate, signedMoney } from "@/lib/format";
import {
  changeDocumentsFor,
  keptAppraisalNote,
  movedHeadline,
  summarise,
  unmovedRows,
  waterfall,
  type ChangeDocument,
} from "@/lib/story";
import { useStory } from "@/lib/use-story";

const OCTOBER_DATE = "2026-10-31";

export function WhatChanged() {
  const { state } = useStory();
  const s = summarise(state);
  const { up, down } = s.changes;
  const unmoved = unmovedRows(state);
  const kept = keptAppraisalNote(state);
  const docs = changeDocumentsFor(state);

  return (
    <Page
      title="What changed"
      back={{ href: "/", label: "Overview" }}
      actions={<p className="text-muted">Since October</p>}
    >
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Stat label="Net worth in October" value={money(octoberNetWorth)}>
          {longDate(OCTOBER_DATE)}
        </Stat>
        <Stat label="Went up" value={up.count ? money(up.amount) : "None"}>
          {holdingCount(up.count)}
        </Stat>
        <Stat label="Went down" value={down.count ? money(-down.amount) : "None"}>
          {holdingCount(down.count)}
        </Stat>
        <Stat label="Net worth now" value={money(s.netWorth)}>
          <span className={s.sinceOctober > 0 ? "text-up" : ""}>{signedMoney(s.sinceOctober)}</span> in total
        </Stat>
      </div>

      <div className="grid gap-3 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
        <Card>
          <div className="mb-[18px] flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
            <CardTitle>{movedHeadline(state)}</CardTitle>
            <span className="text-muted">October to now</span>
          </div>
          <Waterfall />
        </Card>

        <Card>
          <div className="mb-3.5 flex items-baseline justify-between gap-3">
            <CardTitle>Did not move</CardTitle>
            <span className="text-muted">{money(unmoved.reduce((t, h) => t + (h.value ?? 0), 0))}</span>
          </div>
          <ul>
            {unmoved.map((h) => (
              <li key={h.id} className="flex items-center gap-3 border-t border-line py-[13px] last:pb-0">
                <span className="min-w-0 flex-1">
                  <span className="font-medium">{h.name}</span>
                  <span className="block text-[13px] text-muted">
                    {h.source}, {shortDate(h.dated)}
                  </span>
                  {h.id === "harbour" && kept && (
                    <>
                      <span className="mt-1 block text-[13px] text-muted">{kept.footer}</span>
                      <span className="block text-[13px] [overflow-wrap:anywhere] whitespace-pre-line">
                        <span className="sr-only">Reason: </span>
                        {kept.note}
                      </span>
                    </>
                  )}
                </span>
                <span>{money(h.value)}</span>
              </li>
            ))}
          </ul>
        </Card>
      </div>

      <h2 className="mt-2 text-base font-semibold tracking-[-0.02em]">The documents behind each change</h2>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 sm:max-lg:[&>*:last-child:nth-child(odd)]:col-span-2">
        {docs.map((d) => (
          <DocumentCard key={d.id} doc={d} />
        ))}
      </div>
    </Page>
  );
}

function holdingCount(n: number) {
  return n === 0 ? "No holdings" : `${n} ${n === 1 ? "holding" : "holdings"}`;
}

function Stat({ label, value, children }: { label: string; value: string; children: React.ReactNode }) {
  return (
    <Card className="flex flex-col gap-2">
      <h2 className="leading-[1.3] text-muted">{label}</h2>
      <p className="figure">{value}</p>
      <p className="text-muted">{children}</p>
    </Card>
  );
}

/** October's net worth, each step up or down, and where it is now. */
function Waterfall() {
  const { state } = useStory();
  const w = waterfall(state);
  const levels = [w.start, ...w.steps.map((s) => s.to)];
  const lo = Math.min(...levels);
  const hi = Math.max(...levels);
  // The plot runs from 48px to 192px; the bars between show each step to scale.
  const TOP = 48;
  const HEIGHT = 144;
  const y = (v: number) => TOP + (hi === lo ? HEIGHT / 2 : ((hi - v) / (hi - lo)) * HEIGHT);

  const columns = [
    { key: "start", value: money(w.start), name: "31 Oct", note: "Start", from: w.start, to: w.start, kind: "end" as const },
    ...w.steps.map((s) => ({
      key: s.id,
      value: change(s.change),
      name: s.short,
      note: s.change > 0 ? "Up" : "Down",
      from: s.from,
      to: s.to,
      kind: s.change > 0 ? ("up" as const) : ("down" as const),
    })),
    { key: "end", value: money(w.end), name: "Now", note: "End", from: w.end, to: w.end, kind: "end" as const },
  ];
  const width = 100 / columns.length;
  // The first and last figures sit against the inside edge on phone, so they stay in the card.
  const edge = (i: number) => (i === 0 ? "max-sm:text-left" : i === columns.length - 1 ? "max-sm:text-right" : "");

  const sentence =
    `Net worth started at ${money(w.start)}. ` +
    w.steps
      .map((s) => `${s.name} ${s.change > 0 ? "added" : "took off"} ${money(Math.abs(s.change))}`)
      .join(", ") +
    `. It is now ${money(w.end)}.`;

  return (
    <div role="img" aria-label={sentence} className="relative h-[290px] text-[13px] max-sm:text-xs">
      {/* Dashed lines carry each level across to the next column. */}
      {columns.slice(0, -1).map((c, i) => (
        <span
          key={`line-${c.key}`}
          className="absolute border-t border-dashed border-estimated-sq"
          style={{ left: `${(i + 0.5) * width}%`, width: `${width}%`, top: y(c.to) }}
        />
      ))}
      {columns.map((c, i) => {
        const top = c.kind === "end" ? y(c.to) - 4 : y(Math.max(c.from, c.to));
        const height = c.kind === "end" ? 8 : Math.max(2, Math.abs(y(c.from) - y(c.to)));
        const colour = c.kind === "end" ? "bg-ink" : c.kind === "up" ? "bg-brand" : "bg-estimated-sq";
        return (
          <div key={c.key} className="absolute inset-y-0" style={{ left: `${i * width}%`, width: `${width}%` }}>
            {/* On phone the columns are narrow, so a fall is labelled under its bar
                to keep it clear of the label next to it. */}
            <span
              className={`absolute inset-x-0 top-(--above) text-center font-medium whitespace-nowrap ${c.kind === "down" ? "max-sm:top-(--below)" : ""} ${edge(i)}`}
              style={{ "--above": `${top - 26}px`, "--below": `${top + height + 4}px` } as React.CSSProperties}
            >
              {c.value}
            </span>
            <span
              className={`absolute inset-x-[22%] ${c.kind === "end" ? "rounded" : "rounded-lg max-sm:rounded-md"} ${colour}`}
              style={{ top, height }}
            />
            <span className="absolute inset-x-0 top-[246px] px-0.5 text-center leading-[1.35]">
              {c.name}
              <span className="block text-muted">{c.note}</span>
            </span>
          </div>
        );
      })}
    </div>
  );
}

function DocumentCard({ doc }: { doc: ChangeDocument }) {
  return (
    <Card className="flex flex-col">
      <div className="flex items-baseline justify-between gap-3">
        <CardTitle>{doc.name}</CardTitle>
        <span className={`font-medium ${doc.change > 0 ? "text-up" : ""}`}>{change(doc.change)}</span>
      </div>
      <p className="mt-1 mb-3.5 text-muted">{doc.source}</p>
      <dl className="rounded-xl bg-fill-soft px-4 pt-2 pb-3">
        {doc.lines.map((l) => (
          <div key={l.label} className="flex justify-between gap-3 py-2">
            <dt className="text-muted">{l.label}</dt>
            <dd>{pounds(l.amount)}</dd>
          </div>
        ))}
        <div className="-mx-2 mt-1 flex justify-between gap-3 rounded-[7px] bg-brand-soft p-2 font-medium text-brand">
          <dt>{doc.result.label}</dt>
          <dd>{pounds(doc.result.amount)}</dd>
        </div>
      </dl>
      <div className="mt-auto pt-4 text-[13px]">
        <p className="text-muted">{doc.footer}</p>
        {doc.note && (
          <p className="mt-1 [overflow-wrap:anywhere] whitespace-pre-line">
            <span className="sr-only">Reason: </span>
            {doc.note}
          </p>
        )}
      </div>
    </Card>
  );
}
