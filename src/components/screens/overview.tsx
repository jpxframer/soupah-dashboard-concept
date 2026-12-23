"use client";

import Link from "next/link";
import { useChooseValue } from "@/components/shell/choose-value";
import { useReveal } from "@/lib/use-reveal";
import {
  AS_OF,
  loans,
  overviewOrder,
  ownerLabels,
  timeToCashLabels,
  type Status,
} from "@/data/marlowe";
import { change, money, percent, shortDate } from "@/lib/format";
import { Calendar1Icon, DocumentUploadIcon } from "@/lib/icons";
import {
  countedStatuses,
  latestStatementsFor,
  netWorthByMonth,
  overviewRows,
  overviewSubtitle,
  reviewText,
  summarise,
  things,
  totalLoans,
  valuedSentence,
} from "@/lib/story";
import { useStory } from "@/lib/use-story";
import { NetWorthChart } from "@/components/charts/net-worth-chart";
import { Page } from "@/components/shell/page";
import { Button, ButtonLink } from "@/components/ui/button";
import { Card, CardTitle, Track } from "@/components/ui/card";
import { Pill, Square, statusLabel } from "@/components/ui/pill";
import { LoadingContext, useFigures } from "@/components/ui/loading";

/** The Overview. With `loading`, the same layout shows with grey shapes for the figures. */
export function Overview({ loading = false }: { loading?: boolean }) {
  return (
    <LoadingContext value={loading}>
      <OverviewBody />
    </LoadingContext>
  );
}

function OverviewBody() {
  const { state } = useStory();
  const { loading, fig } = useFigures();
  const s = summarise(state);
  // After a value is saved here, net worth, the chart and the proven bar count to the new figures.
  const { mix } = useReveal(state);
  const points = netWorthByMonth(state);
  const drawn = points.map((pt, i) => (i === points.length - 1 ? { ...pt, value: mix((st) => summarise(st).netWorth) } : pt));

  return (
    <Page
      title="Overview"
      subtitle={
        loading ? (
          // Takes the real subtitle's space, so nothing moves when it arrives.
          <span className="relative block">
            <span className="invisible">{overviewSubtitle(state)}</span>
            <span className="absolute inset-0">Getting the latest figures</span>
          </span>
        ) : (
          overviewSubtitle(state)
        )
      }
      actions={
        <>
          <p className="flex flex-none items-center gap-[7px] text-muted">
            <Calendar1Icon className="flex-none" />
            <span>
              <span className="sr-only">Figures at </span>
              {shortDate(AS_OF)}
            </span>
          </p>
          <ButtonLink href="/add" variant="primary" className="max-sm:flex-1">
            <DocumentUploadIcon className="flex-none" />
            Add statement
          </ButtonLink>
        </>
      }
    >
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Stat label="Net worth" value={<Counting shown={money(mix((st) => summarise(st).netWorth))} final={money(s.netWorth)} />}>
          <Link
            href="/changes"
            className={`underline decoration-1 underline-offset-[3px] ${s.sinceOctober > 0 ? "text-up" : "text-ink"}`}
          >
            {change(s.sinceOctober)} since October
          </Link>
        </Stat>
        <Stat label="Everything owned" value={money(s.owned)}>
          {valuedSentence(state)}
        </Stat>
        <Stat label="Loans" value={money(s.loans.amount)}>
          {percent(s.loans.percent)} of everything owned
        </Stat>
        <Stat label="Cash within a month" value={money(s.cashWithinMonth.amount)}>
          {percent(s.cashWithinMonth.percent)} of everything owned
        </Stat>
      </div>

      <div className="grid gap-3 lg:grid-cols-[minmax(0,1.9fr)_minmax(0,1fr)]">
        <Card>
          <NetWorthChart points={points} drawn={drawn} />
        </Card>
        <Proven mix={mix} />
      </div>

      <Holdings />

      <div className="grid gap-3 lg:grid-cols-[minmax(0,1.9fr)_minmax(0,1fr)]">
        <NeedsReview />
        <LatestStatements />
      </div>

      <div className="grid gap-3 max-sm:order-2 sm:grid-cols-2 lg:grid-cols-3">
        <Card id="time-to-cash">
          <CardTitle>Time to cash</CardTitle>
          {timeToCashLabels.map((row) => (
            <BarRow
              key={row.key}
              label={row.label}
              detail={row.detail}
              amount={s.timeToCash[row.key]}
              total={s.owned}
            />
          ))}
        </Card>
        <Card id="who-owns-what">
          <CardTitle>Who owns what</CardTitle>
          {ownerLabels.map((row) => (
            <BarRow
              key={row.owner}
              label={row.owner}
              detail={row.detail}
              amount={s.owners.find((o) => o.name === row.owner)?.amount ?? 0}
              total={s.owned}
            />
          ))}
        </Card>
        <Card id="loans" className="sm:max-lg:col-span-2">
          <CardTitle>Loans</CardTitle>
          {loans.map((loan) => (
            <BarRow
              key={loan.name}
              label={loan.name}
              detail={`Fixed until ${loan.fixedUntil}`}
              amount={loan.amount}
              total={totalLoans}
            />
          ))}
          <div className="mt-[22px] flex justify-between border-t border-line pt-3.5">
            <span className="text-muted">Total borrowed</span>
            <span className="font-medium" {...fig}>
              {money(totalLoans)}
            </span>
          </div>
        </Card>
      </div>
    </Page>
  );
}

function Stat({ label, value, children }: { label: string; value: React.ReactNode; children: React.ReactNode }) {
  const { fig, still } = useFigures();
  return (
    <Card className="flex flex-col gap-2">
      <h2 className="leading-[1.3] text-muted">{label}</h2>
      <p className="figure">
        <span {...fig}>{value}</span>
      </p>
      <p className="text-muted">
        <span {...still}>{children}</span>
      </p>
    </Card>
  );
}

/** A label with its amount, then a bar showing its true share of the total. */
function BarRow({ label, detail, amount, total }: { label: string; detail: string; amount: number; total: number }) {
  const { fig } = useFigures();
  return (
    <>
      <div className="flex items-center gap-3 pt-4 pb-2">
        <span className="min-w-0 flex-1">
          <span {...fig}>{label}</span>
          <span className="block text-[13px] text-muted">
            <span {...fig}>{detail}</span>
          </span>
        </span>
        <span className="font-medium" {...fig}>
          {money(amount)}
        </span>
      </div>
      <Track share={amount / total} className="w-full" {...fig} />
    </>
  );
}

function Proven({ mix }: { mix: Mix }) {
  const { state } = useStory();
  const s = summarise(state);
  const drawnAmount = (st: (typeof countedStatuses)[number]) => mix((x) => summarise(x).byStatus[st].amount);
  const filled = countedStatuses.filter((st) => drawnAmount(st) > 0);
  const { fig } = useFigures();

  return (
    <Card className="flex flex-col">
      <CardTitle>How much is proven</CardTitle>
      <p className="mt-3.5 mb-4 flex items-baseline gap-2.5">
        <span className="figure" {...fig}>
          <Counting shown={percent(Math.round(mix((x) => summarise(x).proven.percent)))} final={percent(s.proven.percent)} />
        </span>
        <span className="text-muted" {...fig}>
          backed by a recent document
        </span>
      </p>
      <div
        role="img"
        aria-label={filled.map((st) => `${percent(s.byStatus[st].percent)} ${statusLabel[st].toLowerCase()}`).join(", ")}
        className="mb-3.5 flex h-2 gap-[3px]"
        {...fig}
      >
        {filled.map((st) => (
          <i
            key={st}
            className={`rounded ${barColour[st]}`}
            style={{ flexGrow: drawnAmount(st), flexBasis: 0 }}
          />
        ))}
      </div>
      <div className="mt-auto">
        {countedStatuses.map((st) => {
          const a = s.byStatus[st];
          return (
            <div key={st} className="flex items-center gap-3 border-t border-line py-[9px]">
              <Square status={st} {...fig} />
              <span className="flex-1">{statusLabel[st]}</span>
              {a.amount > 0 ? (
                <>
                  <span {...fig}>{money(a.amount)}</span>
                  <span className="w-9 text-right text-muted" {...fig}>
                    {percent(a.percent)}
                  </span>
                </>
              ) : (
                <span className="text-muted" {...fig}>
                  None
                </span>
              )}
            </div>
          );
        })}
      </div>
    </Card>
  );
}

type Mix = ReturnType<typeof useReveal>["mix"];

/** A figure that may be counting. Screen readers hear only the final value. */
function Counting({ shown, final }: { shown: string; final: string }) {
  return (
    <>
      <span aria-hidden="true">{shown}</span>
      <span className="sr-only">{final}</span>
    </>
  );
}

const barColour: Record<Status, string> = {
  verified: "bg-verified-sq",
  estimated: "bg-estimated-sq",
  disputed: "bg-disputed-sq",
  outdated: "bg-outdated-sq",
  none: "bg-estimated-sq",
};

const order: readonly string[] = overviewOrder;

function Holdings() {
  const { state } = useStory();
  const s = summarise(state);
  const rows = overviewRows(state).sort(
    (a, b) => order.indexOf(a.group ?? a.id) - order.indexOf(b.group ?? b.id),
  );
  const cell = "border-t border-line py-[13px] pr-3 text-left font-normal group-last:pb-0";
  const wide = "max-md:hidden";
  const notPhone = "max-sm:hidden";
  const { fig } = useFigures();

  return (
    <Card id="holdings" className="max-sm:order-1">
      <div className="mb-4 flex items-center justify-between gap-3">
        <CardTitle>Holdings</CardTitle>
        <ButtonLink href="/holdings">View all</ButtonLink>
      </div>
      <table className="w-full border-separate border-spacing-0">
        <thead>
          <tr className="text-muted">
            <th scope="col" className="pr-3 pb-2.5 text-left font-normal md:w-[20%]">Holding</th>
            <th scope="col" className={`pr-3 pb-2.5 text-left font-normal md:w-[18%] ${wide}`}>Source</th>
            <th scope="col" className={`pr-3 pb-2.5 text-left font-normal md:w-[12%] ${wide}`}>Dated</th>
            <th scope="col" className={`pr-3 pb-2.5 text-left font-normal md:w-[16%] ${notPhone}`}>Share</th>
            <th scope="col" className={`pr-3 pb-2.5 text-left font-normal md:w-[12%] ${wide}`}>Since October</th>
            <th scope="col" className={`pr-3 pb-2.5 text-left font-normal md:w-[11%] ${notPhone}`}>Status</th>
            <th scope="col" className="pb-2.5 text-right font-normal md:w-[11%]">Value</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((h) => {
            const share = (h.value ?? 0) / s.owned;
            return (
              <tr key={h.group ?? h.id} className="group">
                <th scope="row" className={cell}>
                  <span className="font-medium" {...fig}>
                    {h.name}
                  </span>
                  <span className="block text-[13px] text-muted md:hidden">
                    <span {...fig}>
                      {h.source}, {shortDate(h.dated)}
                    </span>
                  </span>
                  <span className="mt-2 block sm:hidden">
                    <Pill status={h.status} {...fig} />
                  </span>
                </th>
                <td className={`${cell} ${wide}`}>
                  <span {...fig}>{h.source}</span>
                </td>
                <td className={`${cell} text-muted ${wide}`}>
                  <span {...fig}>{shortDate(h.dated)}</span>
                </td>
                <td className={`${cell} ${notPhone}`}>
                  <span className="flex items-center gap-3">
                    <Track share={share} {...fig} />
                    <span {...fig}>{percent(Math.round(share * 100))}</span>
                  </span>
                </td>
                <td className={`${cell} ${wide}`}>
                  <span className={!h.change ? "text-muted" : h.change > 0 ? "text-up" : "text-ink"} {...fig}>
                    {change(h.change)}
                  </span>
                </td>
                <td className={`${cell} ${notPhone}`}>
                  <Pill status={h.status} {...fig} />
                </td>
                <td className="border-t border-line py-[13px] text-right font-medium whitespace-nowrap group-last:pb-0 max-sm:align-top">
                  <span {...fig}>{money(h.value)}</span>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </Card>
  );
}

function NeedsReview() {
  const { state } = useStory();
  const choose = useChooseValue();
  const items = reviewText(state);
  const { loading, fig, still } = useFigures();

  return (
    <Card>
      <div className="mb-3.5 flex items-center justify-between gap-3">
        <CardTitle>Needs review</CardTitle>
        <Link
          {...still}
          href="/review"
          className="text-muted underline decoration-estimated-sq underline-offset-[3px] hover:text-ink"
        >
          {things(items.length)}
        </Link>
      </div>
      {items.map((item) => (
        <div
          key={item.id}
          className="flex items-center gap-3 border-t border-line py-[19px] last:pb-0 max-sm:flex-wrap max-sm:items-start max-sm:py-4"
        >
          <Square status={item.status} className="max-sm:mt-[5px]" {...fig} />
          <span className="min-w-0 flex-1">
            <span className="font-medium" {...fig}>
              {item.title}
            </span>
            <span className="block text-muted">
              <span {...fig}>{item.detail}</span>
            </span>
          </span>
          {item.action.kind === "choose" ? (
            <Button
              data-choose-value={loading ? undefined : true}
              onClick={(e) => choose(e.currentTarget)}
              className="max-sm:basis-full"
              {...still}
            >
              {item.action.label}
            </Button>
          ) : (
            <ButtonLink href={item.action.href ?? "/add"} className="max-sm:basis-full" {...still}>
              {item.action.label}
            </ButtonLink>
          )}
        </div>
      ))}
    </Card>
  );
}

function LatestStatements() {
  const { state } = useStory();
  const { fig } = useFigures();
  return (
    <Card>
      <div className="mb-3.5 flex items-center justify-between gap-3">
        <CardTitle>Latest statements</CardTitle>
        <span className="text-muted">Added</span>
      </div>
      {latestStatementsFor(state).map((st) => (
        <div key={st.name} className="flex items-center gap-3 border-t border-line py-[9px]">
          <span className="min-w-0 flex-1">
            <span className="font-medium" {...fig}>
              {st.name}
            </span>
            <span className="block text-[13px] text-muted">
              <span {...fig}>{st.holding}</span>
            </span>
          </span>
          <span className="text-muted" {...fig}>
            {st.added}
          </span>
        </div>
      ))}
    </Card>
  );
}
