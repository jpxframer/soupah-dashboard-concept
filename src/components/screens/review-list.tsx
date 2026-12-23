"use client";

import { AS_OF } from "@/data/marlowe";
import { money, percent, shortDate } from "@/lib/format";
import {
  AGE_SCALE_MONTHS,
  ageLabel,
  doubtView,
  reviewCards,
  settledFor,
  things,
  valueAges,
  type AgeRow,
  type ReviewCard,
} from "@/lib/story";
import { useStory } from "@/lib/use-story";
import { useChooseValue } from "@/components/shell/choose-value";
import { Page } from "@/components/shell/page";
import { Button, ButtonLink } from "@/components/ui/button";
import { Card, CardTitle } from "@/components/ui/card";
import { Pill, Square, squareColour } from "@/components/ui/pill";

export function ReviewList() {
  const { state } = useStory();
  const cards = reviewCards(state);

  return (
    <Page
      title="Review list"
      back={{ href: "/", label: "Overview" }}
      subtitle={`${things(cards.length)}, the biggest effect on net worth first`}
    >
      <div className="grid gap-3 lg:grid-cols-[minmax(0,1.9fr)_minmax(0,1fr)]">
        <div className="flex min-w-0 flex-col gap-3">
          {cards.map((card) => (
            <ReviewItemCard key={card.id} card={card} />
          ))}
        </div>
        <div className="flex min-w-0 flex-col gap-3">
          <InDoubt />
          <SettledRecently />
        </div>
      </div>
      <ValueAges />
    </Page>
  );
}

function ReviewItemCard({ card }: { card: ReviewCard }) {
  const choose = useChooseValue();
  return (
    <Card id={card.id}>
      <div className="mb-3.5 flex items-start justify-between gap-3">
        <CardTitle className="flex gap-2.5">
          <Square status={card.status} className="mt-[5px]" />
          {card.title}
        </CardTitle>
        <Pill status={card.status} />
      </div>
      <div className="rounded-xl bg-fill-soft px-4 py-0.5">
        {card.evidence.map((e) => (
          <div key={e.label} className="flex items-center gap-3 py-3 max-sm:flex-wrap [&+&]:border-t [&+&]:border-line">
            <span className="min-w-0 flex-1">
              <span className="font-medium">{e.label}</span>
              <span className="block text-[13px] text-muted">{e.detail}</span>
            </span>
            {e.inUse && (
              <span className="rounded-full bg-surface px-2.5 py-1 text-[13px] leading-[1.3] font-medium whitespace-nowrap text-estimated">
                In use
              </span>
            )}
            {e.value ? <span className="font-medium">{e.value}</span> : <span className="text-muted">{e.note}</span>}
          </div>
        ))}
      </div>
      <div className="mt-4 flex flex-wrap items-center gap-3">
        <span className="flex-[1_1_200px] text-muted">{card.footer}</span>
        {card.action.kind === "choose" ? (
          <Button
            variant="primary"
            data-choose-value
            onClick={(e) => choose(e.currentTarget)}
            className="max-sm:basis-full"
          >
            {card.action.label}
          </Button>
        ) : (
          <ButtonLink href={card.action.href ?? "/add"} className="max-sm:basis-full">
            {card.action.label}
          </ButtonLink>
        )}
      </div>
    </Card>
  );
}

function InDoubt() {
  const { state } = useStory();
  const d = doubtView(state);
  // Blocks from the right: everything else, then each item in doubt. Each is its true share,
  // and a 3px gap is taken from the end of the block before it.
  const counted = d.rows.filter((r) => r.value !== null);
  const blocks = [
    { id: "rest", colour: "bg-fill", share: 1 - counted.reduce((t, r) => t + r.share, 0) },
    ...counted.map((r) => ({ id: r.id, colour: squareColour[r.status], share: r.share })),
  ];
  let left = 0;

  return (
    <Card>
      <CardTitle>How much is in doubt</CardTitle>
      <p className="figure mt-3.5 mb-1">{money(d.total.amount)}</p>
      <p className="mb-4 text-muted">{percent(d.total.percent)} of everything owned</p>
      <div
        role="img"
        aria-label={`${money(d.total.amount)} of ${money(d.owned)} is in doubt`}
        className="relative mb-3.5 h-2"
      >
        {blocks.map((b, i) => {
          const style = { left: `${left * 100}%`, width: `${b.share * 100}%` };
          left += b.share;
          return (
            <span key={b.id} className={`absolute inset-y-0 ${i < blocks.length - 1 ? "pr-[3px]" : ""}`} style={style}>
              <i className={`block h-full rounded-[4px] ${b.colour}`} />
            </span>
          );
        })}
      </div>
      {d.rows.map((r) => (
        <div key={r.id} className="flex items-center gap-3 border-t border-line py-2.5">
          <Square status={r.status} />
          <span className="flex-1">{r.name}</span>
          {r.value === null ? <span className="text-muted">Not counted</span> : <span>{money(r.value)}</span>}
        </div>
      ))}
    </Card>
  );
}

function SettledRecently() {
  const { state } = useStory();
  return (
    <Card className="lg:flex-1">
      <div className="mb-3.5 flex items-center justify-between gap-3">
        <CardTitle>Settled recently</CardTitle>
        <span className="text-muted">By</span>
      </div>
      {settledFor(state).map((s) => (
        <div key={s.holding} className="flex items-center gap-3 border-t border-line py-[11px]">
          <span className="min-w-0 flex-1">
            <span className="font-medium">{s.holding}</span>
            <span className="block text-[13px] text-muted">{s.what}</span>
          </span>
          <span className="whitespace-nowrap text-muted">
            {s.by}, {s.on}
          </span>
        </div>
      ))}
    </Card>
  );
}

const ageGrid =
  "grid grid-cols-[200px_minmax(0,1fr)_90px] items-center gap-5 max-sm:grid-cols-[minmax(0,1fr)_auto] max-sm:gap-x-3 max-sm:gap-y-2.5";

/** Position on the age chart, as a share of the track. A year is 30%. */
const at = (months: number) => Math.min(months, AGE_SCALE_MONTHS) / AGE_SCALE_MONTHS;
const pc = (share: number) => `${(share * 100).toFixed(2)}%`;

function ValueAges() {
  const { state } = useStory();
  const rows = valueAges(state);
  const ticks = [0, 12, 24, 36];

  return (
    <Card>
      <div className="mb-3.5 flex items-center justify-between gap-3 max-sm:flex-wrap max-sm:gap-y-0.5">
        <CardTitle>How old is each value</CardTitle>
        <span className="text-muted">At {shortDate(AS_OF)}</span>
      </div>
      {rows.map((r) => (
        <AgeLine key={r.id} row={r} />
      ))}
      <div aria-hidden="true" className={`${ageGrid} pt-1.5 text-[13px] text-muted max-sm:grid-cols-1`}>
        <span className="max-sm:hidden" />
        <span className="relative h-[18px]">
          {ticks.map((m) => (
            <span
              key={m}
              className={`absolute whitespace-nowrap ${m === 0 ? "" : "-translate-x-1/2"}`}
              style={{ left: pc(at(m)) }}
            >
              {m === 0 ? "New" : ageLabel(m)}
            </span>
          ))}
        </span>
        <span className="max-sm:hidden" />
      </div>
      <div className="mt-3.5 flex flex-wrap gap-x-5 gap-y-2 border-t border-line pt-3.5 text-[13px] text-muted">
        <span className="inline-flex items-center gap-2">
          <span className="size-2.5 rounded-[3px] bg-brand" />
          Age of the document
        </span>
        <span className="inline-flex items-center gap-2">
          <span className="size-2.5 rounded-[3px] bg-outdated-sq" />
          Past its limit
        </span>
        <span className="inline-flex items-center gap-2">
          <span className="h-3.5 w-0.5 rounded-[1px] bg-ink" />
          When a new one is needed
        </span>
      </div>
    </Card>
  );
}

function AgeLine({ row }: { row: AgeRow }) {
  const age = at(row.months);
  const limit = at(row.limitMonths);
  return (
    <div className={`${ageGrid} border-t border-line py-2.5`}>
      <span className="min-w-0">
        <span className="font-medium">{row.name}</span>
        <span className="block text-[13px] text-muted">{row.source}</span>
      </span>
      <span aria-hidden="true" className="relative h-2 rounded-[4px] bg-fill max-sm:col-span-2 max-sm:row-start-2">
        <i
          className="absolute top-0 left-0 h-2 rounded-[4px] bg-brand"
          style={{ width: `max(6px, ${pc(Math.min(age, limit))})` }}
        />
        {row.past && (
          <i
            className="absolute top-0 h-2 rounded-[4px] bg-outdated-sq"
            style={{ left: `calc(${pc(limit)} + 2px)`, width: `calc(${pc(age - limit)} - 2px)` }}
          />
        )}
        <b
          className="absolute -top-1 -ml-px h-4 w-0.5 rounded-[1px] bg-ink shadow-[0_0_0_2px_var(--color-surface)]"
          style={{ left: pc(limit) }}
        />
      </span>
      <span className={`text-right ${row.past ? "font-medium" : ""}`}>
        {row.label}
        <span className="sr-only">
          {row.past ? `, past its limit of ${ageLabel(row.limitMonths)}` : `, a new one is needed at ${ageLabel(row.limitMonths)}`}
        </span>
      </span>
    </div>
  );
}
