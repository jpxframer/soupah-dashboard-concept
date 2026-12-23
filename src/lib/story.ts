// The demo's state and all its maths.
// Two choices drive everything: which Harbour House value is used, and
// whether the new statement was added. Every figure on screen comes from here.
// Money is in whole thousands of pounds.

import {
  AS_OF,
  barNames,
  changeDocuments,
  expectedStatements,
  recentStatements,
  sampleFile,
  shortNames,
  harbourValues,
  latestStatements,
  holdings as baseHoldings,
  loans,
  netWorthHistory,
  newStatement,
  octoberNetWorth,
  otherProperties,
  overviewOrder,
  privateFundsWithinYear,
  reviewPages,
  settledRecently,
  statementsOnFile,
  type Holding,
  type HoldingId,
  type Kind,
  type Owner,
  type Status,
} from "../data/marlowe";
import { longDate, money, pounds, shortDate, statusWords } from "./format";

/** "open" means Harbour House is still disputed, whether or not someone chose to leave it so. */
export type HarbourChoice = "open" | "appraisal" | "lender";
export type StatementChoice = "none" | "added";

export interface StoryState {
  harbour: HarbourChoice;
  statement: StatementChoice;
  /** Why Harbour House's value was chosen. Plain text, kept for the session only. */
  reason?: string;
  /** The sample statement has been opened for reading. Changes no figure. */
  opened?: boolean;
  /** Showing the empty state: a family with nothing added yet. Leaving it keeps every choice above. */
  empty?: boolean;
}

/** The longest reason the panel accepts. */
export const REASON_LIMIT = 140;

/** A reason as stored: trimmed, at most REASON_LIMIT characters, or nothing. */
export function cleanReason(text: unknown): string | undefined {
  if (typeof text !== "string") return undefined;
  const clean = text.trim().slice(0, REASON_LIMIT);
  return clean || undefined;
}

export const startState: StoryState = { harbour: "open", statement: "none" };

/** A holding as it stands in a given state, with its change since October. */
export interface LiveHolding extends Holding {
  /** Change since 31 October, thousands of pounds. null when there is no value. */
  change: number | null;
  /** Value before the new statement, shown as "was £31.50m". Only set once it changed. */
  was?: number;
}

/** Share of a total as a whole percent, rounded on its own. */
export function percentOf(part: number, total: number): number {
  if (total <= 0) return 0;
  return Math.round((part * 100) / total);
}

/** Every holding as it stands in this state. */
export function holdingsFor(state: StoryState): LiveHolding[] {
  return baseHoldings.map((h) => {
    let live: LiveHolding = { ...h, change: null };

    if (h.id === "harbour") {
      if (state.harbour === "lender") {
        const v = harbourValues.lender;
        live = { ...live, value: v.value, source: v.source, dated: v.dated, status: "verified" };
      } else if (state.harbour === "appraisal") {
        live = { ...live, status: "estimated" };
      }
    }

    if (h.id === newStatement.holding && state.statement === "added") {
      live = {
        ...live,
        value: newStatement.closing,
        source: newStatement.source,
        dated: newStatement.dated,
        status: "verified",
        was: h.value ?? undefined,
      };
    }

    live.change = live.value === null || live.october === null ? null : live.value - live.october;
    return live;
  });
}

/** Holdings that have a value. The boat is listed but never counted. */
export function counted(list: LiveHolding[]): LiveHolding[] {
  return list.filter((h) => h.value !== null);
}

function sum(list: { value: number | null }[]): number {
  return list.reduce((total, h) => total + (h.value ?? 0), 0);
}

export const totalLoans = loans.reduce((total, l) => total + l.amount, 0);

export type CountedStatus = Exclude<Status, "none">;
export const countedStatuses: CountedStatus[] = ["verified", "estimated", "disputed", "outdated"];

export interface Amount {
  amount: number;
  /** Whole percent of everything owned. */
  percent: number;
}

/** Monthly net worth, with November worked out from the state. */
export function netWorthByMonth(state: StoryState) {
  return [...netWorthHistory, { month: "Nov", year: 2026, value: summarise(state).netWorth }];
}

/** The rows on the Overview: the three other properties share one row. */
export function overviewRows(state: StoryState): LiveHolding[] {
  const list = counted(holdingsFor(state));
  const grouped = list.filter((h) => h.group === "otherProperties");
  const rows: LiveHolding[] = [];
  for (const h of list) {
    if (h.group !== "otherProperties") {
      rows.push(h);
    } else if (h === grouped[0]) {
      rows.push({
        ...h,
        name: otherProperties.name,
        source: otherProperties.source,
        value: sum(grouped),
        october: grouped.reduce((t, g) => t + (g.october ?? 0), 0),
        change: grouped.reduce((t, g) => t + (g.change ?? 0), 0),
      });
    }
  }
  return rows;
}

/** Total value of counted holdings grouped by kind or owner, in first-seen order. */
export function groupTotals(list: LiveHolding[], by: "kind" | "owner") {
  const totals = new Map<Kind | Owner, number>();
  for (const h of counted(list)) {
    const key = h[by];
    totals.set(key, (totals.get(key) ?? 0) + (h.value ?? 0));
  }
  return [...totals].map(([name, amount]) => ({ name, amount }));
}

/** Months between a document's date and AS_OF, with part months as a fraction. */
export function ageInMonths(dated: string, asOf: string = AS_OF): number {
  const [y1, m1, d1] = dated.split("-").map(Number);
  const [y2, m2, d2] = asOf.split("-").map(Number);
  const daysInMonth = new Date(Date.UTC(y2, m2, 0)).getUTCDate();
  return (y2 - y1) * 12 + (m2 - m1) + (d2 - d1) / daysInMonth;
}

export interface ReviewItem {
  id: HoldingId;
  status: Status;
  /** Value in doubt, or null when there is no value. */
  value: number | null;
}

/** Everything on the review list, the biggest effect on net worth first. */
export function reviewItems(state: StoryState): ReviewItem[] {
  return holdingsFor(state)
    .filter((h) => h.status === "disputed" || h.status === "outdated" || h.status === "none")
    .map((h) => ({ id: h.id, status: h.status, value: h.value }))
    .sort((a, b) => (b.value ?? -1) - (a.value ?? -1));
}

/** All the figures for one state. */
export function summarise(state: StoryState) {
  const all = holdingsFor(state);
  const valued = counted(all);
  const owned = sum(valued);
  const netWorth = owned - totalLoans;
  const share = (amount: number): Amount => ({ amount, percent: percentOf(amount, owned) });

  const byStatus = Object.fromEntries(
    countedStatuses.map((s) => [s, share(sum(valued.filter((h) => h.status === s)))]),
  ) as Record<CountedStatus, Amount>;

  const sameDay = sum(valued.filter((h) => h.timeToCash === "sameDay"));
  const withinMonth = sum(valued.filter((h) => h.timeToCash === "withinMonth"));
  const withinYear = privateFundsWithinYear;
  const longer = owned - sameDay - withinMonth - withinYear;

  const moved = valued.filter((h) => (h.change ?? 0) !== 0);
  const up = moved.filter((h) => (h.change ?? 0) > 0);
  const down = moved.filter((h) => (h.change ?? 0) < 0);
  const changeOf = (list: LiveHolding[]) => list.reduce((t, h) => t + (h.change ?? 0), 0);

  const review = reviewItems(state);
  const inDoubt = sum(review);

  return {
    holdingCount: all.length,
    valuedCount: valued.length,
    unvaluedCount: all.length - valued.length,
    owned,
    loans: share(totalLoans),
    netWorth,
    sinceOctober: netWorth - octoberNetWorth,
    byStatus,
    /** Share backed by a recent document. */
    proven: byStatus.verified,
    cashWithinMonth: share(sameDay + withinMonth),
    timeToCash: { sameDay, withinMonth, withinYear, longer },
    owners: groupTotals(all, "owner"),
    statements: statementsOnFile + (state.statement === "added" ? 1 : 0),
    review: { count: review.length, inDoubt: share(inDoubt) },
    changes: {
      /** One step per holding that moved, in the order the holdings are listed. */
      steps: moved.map((h) => ({ id: h.id, name: h.name, change: h.change ?? 0 })),
      up: { amount: changeOf(up), count: up.length },
      down: { amount: changeOf(down), count: down.length },
      unmoved: valued.filter((h) => (h.change ?? 0) === 0),
    },
  };
}

export type Summary = ReturnType<typeof summarise>;

/** Latest statements, newest first, four rows. The new statement leads once added. */
export function latestStatementsFor(state: StoryState) {
  const list = state.statement === "added" ? [newStatement.latest, ...latestStatements] : [...latestStatements];
  return list.slice(0, 4);
}

/** Check the statement's figures add up, given the reading of the faint figure. */
export function checkStatement(distributions: number) {
  const s = newStatement;
  const computed = s.opening + s.contributions - distributions + s.gain;
  const gap = Math.abs(computed - s.closing);
  return { computed, closing: s.closing, gap, addsUp: gap === 0 };
}

// Sentences on screen. They are built from the state so they always agree
// with the figures.

const smallNumbers = ["no", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten"];

/** 3 becomes "three". Numbers above ten stay as digits. */
export function numberWord(n: number): string {
  return smallNumbers[n] ?? String(n);
}

/** "3 things" or "1 thing". */
export function things(n: number): string {
  return `${n} ${n === 1 ? "thing" : "things"}`;
}

/** "Everything the family owns, 3 things need review". */
export function overviewSubtitle(state: StoryState): string {
  const n = summarise(state).review.count;
  return `Everything the family owns, ${things(n)} ${n === 1 ? "needs" : "need"} review`;
}

/** "9 holdings valued, 1 without a value". */
export function valuedSentence(state: StoryState): string {
  const s = summarise(state);
  const holdingWord = s.valuedCount === 1 ? "holding" : "holdings";
  return `${s.valuedCount} ${holdingWord} valued, ${s.unvaluedCount} without a value`;
}

export interface ReviewText extends ReviewItem {
  title: string;
  detail: string;
  /** What the button does: open the Choose a value panel, or go to Add a statement. */
  /** For "add", href opens Add a statement for this holding. */
  action: { label: string; kind: "choose" | "add"; href?: string };
}

/** Title, detail and button for each item on the review list. */
export function reviewText(state: StoryState): ReviewText[] {
  const live = holdingsFor(state);
  return reviewItems(state).map((item) => {
    const h = live.find((x) => x.id === item.id)!;
    if (h.status === "disputed") {
      return {
        ...item,
        title: `${h.name} has two values`,
        detail: `Appraisal ${money(harbourValues.appraisal.value)}, lender ${money(harbourValues.lender.value)}. The appraisal is in use.`,
        action: { label: "Choose a value", kind: "choose" },
      };
    }
    if (h.status === "outdated") {
      const years = Math.floor(ageInMonths(h.dated) / 12);
      return {
        ...item,
        title: `The ${h.name.toLowerCase()} valuation is ${numberWord(years)} ${years === 1 ? "year" : "years"} old`,
        detail: `${money(h.value)}, last valued ${longDate(h.dated)}.`,
        action: { label: "Add a valuation", kind: "add", href: `/add?for=${h.id}` },
      };
    }
    return {
      ...item,
      title: `The ${h.name.toLowerCase()} has no value yet`,
      detail: "It is listed but not counted in any total.",
      action: { label: "Add a value", kind: "add", href: `/add?for=${h.id}` },
    };
  });
}

// Choose a value

function harbourIn(state: StoryState) {
  return holdingsFor(state).find((h) => h.id === "harbour")!;
}

/** The loan against Harbour House as a share of the value in use. */
export function harbourLoanShare(state: StoryState): number {
  return percentOf(harbourValues.loan, harbourIn(state).value ?? 0);
}

/** "Two documents are £0.80m apart". */
export function harbourGapSentence(): string {
  return `Two documents are ${money(harbourValues.appraisal.value - harbourValues.lender.value)} apart`;
}

export interface HarbourOption {
  choice: HarbourChoice;
  title: string;
  value: number | null;
  detail: string;
  /** The line from the document, shown when the option is picked. */
  document?: { source: string; page: number; label: string; amount: number };
}

/** The three options in the panel. */
export function harbourOptions(state: StoryState): HarbourOption[] {
  const { appraisal, lender } = harbourValues;
  const appraisalInUse = state.harbour !== "lender";
  return [
    {
      choice: "appraisal",
      title: "Appraisal",
      value: appraisal.value,
      detail: `${appraisalInUse ? "In use now. " : ""}${shortDate(appraisal.dated)}, ${appraisal.note}`,
      document: { source: appraisal.source, page: appraisal.page, label: "Market value", amount: appraisal.value },
    },
    {
      choice: "lender",
      title: "Lender valuation",
      value: lender.value,
      detail: `Newest. ${shortDate(lender.dated)}, ${lender.note}`,
      document: { source: lender.source, page: lender.page, label: "Market value", amount: lender.value },
    },
    {
      choice: "open",
      title: "Leave it disputed",
      value: null,
      detail: "Keep the appraisal and ask again later",
    },
  ];
}

/** The save button: "Use £7.40m", "Use £8.20m" or "Leave as disputed". */
export function harbourButton(choice: HarbourChoice): string {
  if (choice === "open") return "Leave as disputed";
  return `Use ${money(harbourValues[choice].value)}`;
}

/** The message after saving. */
export function harbourMessage(choice: HarbourChoice): string {
  if (choice === "open") return "Harbour House is still disputed";
  return `Harbour House is now ${money(harbourValues[choice].value)}`;
}

/** "What changes" in the panel: each row before and after the choice. */
export function harbourEffects(state: StoryState, choice: HarbourChoice) {
  const next: StoryState = { ...state, harbour: choice };
  const [a, b] = [summarise(state), summarise(next)];
  const [ha, hb] = [harbourIn(state), harbourIn(next)];
  return [
    { label: "Harbour House", before: money(ha.value), after: money(hb.value) },
    { label: "Net worth", before: money(a.netWorth), after: money(b.netWorth) },
    { label: "Loan against the house", before: `${harbourLoanShare(state)}%`, after: `${harbourLoanShare(next)}%` },
    { label: "Proven by documents", before: `${a.proven.percent}%`, after: `${b.proven.percent}%` },
    { label: "Status", before: statusWords[ha.status], after: statusWords[hb.status] },
  ];
}

// What changed

/** "Three holdings moved net worth". */
export function movedHeadline(state: StoryState): string {
  const n = summarise(state).changes.steps.length;
  const word = numberWord(n);
  return `${word[0].toUpperCase()}${word.slice(1)} ${n === 1 ? "holding" : "holdings"} moved net worth`;
}

/** The steps from October to now, each with the running total before and after. */
export function waterfall(state: StoryState) {
  let running = octoberNetWorth;
  const steps = summarise(state).changes.steps.map((s) => {
    const from = running;
    running += s.change;
    return { ...s, short: shortNames[s.id] ?? s.name, from, to: running };
  });
  return { start: octoberNetWorth, steps, end: running };
}

export interface ChangeDocument {
  id: HoldingId;
  name: string;
  change: number;
  source: string;
  lines: { label: string; amount: number }[];
  result: { label: string; amount: number };
  footer: string;
  /** The reason given when the value was chosen, as typed. */
  note?: string;
}

/** The document behind each step, in the same order as the steps. */
export function changeDocumentsFor(state: StoryState): ChangeDocument[] {
  return summarise(state).changes.steps.map((step) => {
    const base = { id: step.id, name: step.name, change: step.change };
    if (step.id === "shares" || step.id === "cash") {
      const d = changeDocuments[step.id];
      const lines = d.lines.map((l) => ({ ...l }));
      return {
        ...base,
        source: `${d.document}, page ${d.page}`,
        lines,
        result: { label: d.closingLabel, amount: lines.reduce((t, l) => t + l.amount, 0) },
        footer: `Added by ${d.added.by}, ${d.added.on}`,
      };
    }
    if (step.id === "harbour") {
      const { appraisal, lender, chosen } = harbourValues;
      return {
        ...base,
        source: `${lender.source}, page ${lender.page}`,
        lines: [
          { label: `Appraisal, ${shortDate(appraisal.dated).slice(0, -5)}`, amount: appraisal.value },
          { label: `Lender, ${shortDate(lender.dated).slice(0, -5)}`, amount: lender.value },
          { label: "Difference", amount: lender.value - appraisal.value },
        ],
        result: { label: "Value in use", amount: lender.value },
        footer: `Chosen by ${chosen.by}, ${chosen.on}`,
        note: state.reason,
      };
    }
    // Private funds, from the new statement
    const s = newStatement;
    const distributions = s.distributionsOptions[0];
    return {
      ...base,
      source: `${s.source}, page ${s.page}`,
      lines: [
        { label: "Opening value", amount: s.opening },
        { label: "Money added", amount: s.contributions },
        { label: "Money returned", amount: -distributions },
        { label: "Gain", amount: s.gain },
      ],
      result: { label: "Closing value", amount: checkStatement(distributions).computed },
      footer: `Added by ${s.added.by}, ${s.added.on}`,
    };
  });
}

/** Bottom and top of the net worth chart: whole £5m steps around the data. */
export function chartScale(values: number[], step = 5_000) {
  const min = Math.floor(Math.min(...values) / step) * step;
  const max = Math.ceil(Math.max(...values) / step) * step;
  const ticks: number[] = [];
  for (let v = max; v >= min; v -= step) ticks.push(v);
  return { min, max, ticks };
}

// Saving the state between pages and a refresh. Storage can fail
// (private browsing, blocked storage), so every call is wrapped and the
// demo carries on without it.

export const STORAGE_KEY = "wealth-concept-story";

type StorageLike = Pick<Storage, "getItem" | "setItem" | "removeItem">;

function defaultStorage(): StorageLike | undefined {
  try {
    return typeof window === "undefined" ? undefined : window.sessionStorage;
  } catch {
    return undefined;
  }
}

function isState(value: unknown): value is StoryState {
  if (typeof value !== "object" || value === null) return false;
  const v = value as Record<string, unknown>;
  return (
    (v.harbour === "open" || v.harbour === "appraisal" || v.harbour === "lender") &&
    (v.statement === "none" || v.statement === "added")
  );
}

export function readState(storage: StorageLike | undefined = defaultStorage()): StoryState {
  try {
    const raw = storage?.getItem(STORAGE_KEY);
    if (!raw) return startState;
    const parsed: unknown = JSON.parse(raw);
    if (!isState(parsed)) return startState;
    const state: StoryState = { harbour: parsed.harbour, statement: parsed.statement };
    const extra = parsed as { reason?: unknown; opened?: unknown; empty?: unknown };
    const reason = cleanReason(extra.reason);
    if (reason) state.reason = reason;
    if (extra.opened === true) state.opened = true;
    if (extra.empty === true) state.empty = true;
    return state;
  } catch {
    return startState;
  }
}

export function writeState(state: StoryState, storage: StorageLike | undefined = defaultStorage()) {
  try {
    storage?.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Carry on without saving.
  }
}

export function clearState(storage: StorageLike | undefined = defaultStorage()) {
  try {
    storage?.removeItem(STORAGE_KEY);
  } catch {
    // Nothing to clear.
  }
}

/** "Did not move": counted rows with no change since October, biggest first. */
export function unmovedRows(state: StoryState): LiveHolding[] {
  return overviewRows(state)
    .filter((h) => (h.change ?? 0) === 0)
    .sort((a, b) => (b.value ?? 0) - (a.value ?? 0));
}

/** The second line of a message: how net worth moved, or else what changed. */
export function changeLine(before: StoryState, after: StoryState): string {
  const [a, b] = [summarise(before).netWorth, summarise(after).netWorth];
  if (a !== b) return `Net worth went from ${money(a)} to ${money(b)}`;
  const [ha, hb] = [harbourIn(before), harbourIn(after)];
  if (ha.status !== hb.status) return `Status is now ${statusWords[hb.status]}`;
  return `Net worth stays at ${money(b)}`;
}

// Add a statement and Check the figures

/** Expected next: Private funds leaves once its statement is added. */
export function expectedFor(state: StoryState) {
  return expectedStatements.filter((e) => !(state.statement === "added" && e.id === newStatement.holding));
}

/** Added recently: the new statement leads once added. */
export function recentFor(state: StoryState) {
  const added = {
    document: newStatement.source,
    holding: holdingsFor(state).find((h) => h.id === newStatement.holding)!.name,
    figures: sampleFile.figures,
    by: newStatement.added.by,
    on: newStatement.added.on,
  };
  return state.statement === "added" ? [added, ...recentStatements] : [...recentStatements];
}

export type LineId = "header" | "opening" | "contributions" | "distributions" | "gain" | "closing";

/** A figure as printed on the page: "31,500,000", or "(900,000)" for money out. */
function printed(thousands: number) {
  const plain = pounds(Math.abs(thousands)).slice(1);
  return thousands < 0 ? `(${plain})` : plain;
}

/** The lines on the statement page. The money returned is faint. */
export function pageLines() {
  const s = newStatement;
  return [
    { id: "opening" as const, label: "Opening balance", amount: printed(s.opening) },
    { id: "contributions" as const, label: "Contributions", amount: printed(s.contributions) },
    { id: "distributions" as const, label: "Distributions", amount: printed(-s.distributionsOptions[0]), faint: true },
    { id: "gain" as const, label: "Net gain", amount: printed(s.gain) },
    { id: "closing" as const, label: "Closing balance", amount: printed(s.closing), strong: true },
  ];
}

/** What Soupah read. `distributions` is the figure confirmed, or null while unsure. */
export function readRows(distributions: number | null) {
  const s = newStatement;
  const holding = baseHoldings.find((h) => h.id === s.holding)!.name;
  return [
    { id: "header" as const, label: "Holding", value: holding },
    { id: "header" as const, label: "Dated", value: shortDate(s.dated) },
    { id: "opening" as const, label: "Opening value", value: pounds(s.opening) },
    { id: "contributions" as const, label: "Money added", value: pounds(s.contributions) },
    { id: "distributions" as const, label: "Money returned", value: distributions === null ? "Not sure" : pounds(distributions), unsure: distributions === null },
    { id: "gain" as const, label: "Gain", value: pounds(s.gain) },
    { id: "closing" as const, label: "Closing value", value: pounds(s.closing) },
  ];
}

/** The check under the figures, and the pill beside the title. */
export function checkMessage(distributions: number | null) {
  if (distributions === null) {
    return { kind: "confirm" as const, pill: "1 to confirm", text: "Confirm the figure above and Soupah will check the total." };
  }
  const c = checkStatement(distributions);
  if (!c.addsUp) {
    return {
      kind: "gap" as const,
      pill: "Does not add up",
      text: `Does not add up. The figures come to ${pounds(c.computed)}, but the closing value is ${pounds(c.closing)}: a ${pounds(c.gap)} gap. Look at the faint figure again.`,
    };
  }
  return { kind: "ok" as const, pill: "All checked", text: `All checked. The figures add up to the closing value, ${pounds(c.closing)}.` };
}

/** "What this will change": each row before and after adding the statement. */
export function statementEffects(state: StoryState) {
  const next: StoryState = { ...state, statement: "added" };
  const [a, b] = [summarise(state), summarise(next)];
  const find = (st: StoryState) => holdingsFor(st).find((h) => h.id === newStatement.holding)!;
  const [ha, hb] = [find(state), find(next)];
  return [
    { label: ha.name, before: money(ha.value), after: money(hb.value) },
    { label: "Net worth", before: money(a.netWorth), after: money(b.netWorth) },
    { label: "Proven by documents", before: `${a.proven.percent}%`, after: `${b.proven.percent}%` },
    { label: "Status", before: statusWords[ha.status], after: statusWords[hb.status] },
  ];
}

/** The message after adding: "Private funds is now £32.10m". */
export function statementMessage(state: StoryState): string {
  const h = holdingsFor({ ...state, statement: "added" }).find((x) => x.id === newStatement.holding)!;
  return `${h.name} is now ${money(h.value)}`;
}

/** Under Harbour House in "Did not move": who kept the appraisal and why, once a reason was given. */
export function keptAppraisalNote(state: StoryState) {
  if (state.harbour !== "appraisal" || !state.reason) return null;
  const { chosen } = harbourValues;
  return { footer: `Chosen by ${chosen.by}, ${chosen.on}`, note: state.reason };
}

// Holdings

export type StatusFilter = Status | "all";
export type GroupBy = "kind" | "owner";

/** The status filters, in order, with how many holdings each has. A status with none is left out. */
export function statusFilters(state: StoryState) {
  const all = holdingsFor(state);
  const order: Status[] = ["verified", "estimated", "disputed", "outdated", "none"];
  return [
    { id: "all" as StatusFilter, count: all.length },
    ...order.map((st) => ({ id: st as StatusFilter, count: all.filter((h) => h.status === st).length })).filter((f) => f.count > 0),
  ];
}

/** True when a holding matches what was typed: name, owner, source or kind, any case. */
export function matchesQuery(h: LiveHolding, query: string): boolean {
  const q = query.trim().toLowerCase();
  if (!q) return true;
  return [h.name, h.owner, h.source, h.kind].some((field) => field.toLowerCase().includes(q));
}

/** The rows on Holdings after filtering and searching, grouped, with subtotals. */
export function holdingsView(state: StoryState, filter: StatusFilter, query: string, by: GroupBy) {
  const owned = summarise(state).owned;
  const rows = holdingsFor(state).filter((h) => (filter === "all" || h.status === filter) && matchesQuery(h, query));
  const groups: { name: string; total: number; rows: LiveHolding[] }[] = [];
  for (const h of rows) {
    const name = by === "kind" ? h.kind : h.owner;
    let group = groups.find((g) => g.name === name);
    if (!group) groups.push((group = { name, total: 0, rows: [] }));
    group.rows.push(h);
    group.total += h.value ?? 0;
  }
  const total = sum(rows);
  return {
    rows,
    groups,
    /** Counted value of the rows shown. */
    total,
    owned,
    /** Share of everything owned, for a row's bar: the true share, never scaled. */
    share: (h: LiveHolding) => (h.value === null ? null : h.value / owned),
  };
}

/** One block per holding with a value, in table order, each its true share of everything owned. */
export function barBlocks(state: StoryState) {
  const owned = summarise(state).owned;
  return counted(holdingsFor(state)).map((h) => ({
    id: h.id,
    name: h.name,
    short: barNames[h.id] ?? null,
    value: h.value!,
    status: h.status,
    share: h.value! / owned,
    percent: percentOf(h.value!, owned),
  }));
}

/** A spreadsheet cell: quoted when needed, and never read as a formula. */
function cell(value: string | number): string {
  let text = String(value);
  if (typeof value === "string" && /^[=+\-@\t\r]/.test(text)) text = `'${text}`;
  return /[",\r\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
}

/** The rows shown, as a CSV file that opens cleanly in Excel. Values are whole pounds. */
export function holdingsCsv(rows: LiveHolding[], owned: number): string {
  const head = ["Holding", "Kind", "Owner", "Source", "Dated", "Status", "Share of everything owned", "Value (£)"];
  const lines = rows.map((h) => [
    h.name,
    h.kind,
    h.owner,
    h.source,
    h.dated,
    statusWords[h.status],
    h.value === null ? "Not counted" : `${percentOf(h.value, owned)}%`,
    h.value === null ? "Not counted" : h.value * 1000,
  ]);
  // The byte order mark tells Excel the file is UTF-8, so £ shows correctly.
  return "\uFEFF" + [head, ...lines].map((line) => line.map(cell).join(",")).join("\r\n") + "\r\n";
}

/** "holdings-2026-11-30.csv": named after the date the figures are at. */
export function csvFileName(): string {
  return `holdings-${AS_OF}.csv`;
}

// Review list

/** One line of evidence inside a review card: a document and what it says. */
export interface Evidence {
  label: string;
  detail: string;
  /** A figure on the right, or words in muted text when there is no figure. */
  value?: string;
  note?: string;
  inUse?: boolean;
}

export interface ReviewCard extends ReviewText {
  evidence: Evidence[];
  footer: string;
}

/** The cards on the Review list, the biggest effect on net worth first. */
export function reviewCards(state: StoryState): ReviewCard[] {
  return reviewText(state).map((item) => {
    const h = holdingsFor(state).find((x) => x.id === item.id)!;
    if (item.status === "disputed") {
      const { appraisal, lender } = harbourValues;
      return {
        ...item,
        evidence: [
          { label: appraisal.source, detail: `${shortDate(appraisal.dated)}, page ${appraisal.page}`, value: money(appraisal.value), inUse: true },
          { label: lender.source, detail: `${shortDate(lender.dated)}, page ${lender.page}`, value: money(lender.value) },
        ],
        footer: `The lender value would take ${money(appraisal.value - lender.value)} off net worth.`,
      };
    }
    if (item.status === "outdated") {
      const due = addMonths(h.dated, h.limitMonths);
      const lateYears = Math.floor((ageInMonths(h.dated) - h.limitMonths) / 12);
      const late =
        lateYears >= 1
          ? `${capital(numberWord(lateYears))} ${lateYears === 1 ? "year" : "years"} late`
          : "Late";
      return {
        ...item,
        evidence: [
          { label: h.source, detail: `${shortDate(h.dated)}, page ${reviewPages.art}`, value: money(h.value), inUse: true },
          { label: "New valuation", detail: `Was due ${shortDate(due)}`, note: late },
        ],
        footer: `${money(h.value)} of net worth rests on this one document.`,
      };
    }
    return {
      ...item,
      evidence: [{ label: h.source, detail: `${shortDate(h.dated)}, page ${reviewPages.boat}`, note: "Named, no value given" }],
      footer: "It is not counted in net worth.",
    };
  });
}

function capital(word: string): string {
  return word.charAt(0).toUpperCase() + word.slice(1);
}

/** The date a number of whole months after an ISO date, as ISO. */
function addMonths(iso: string, months: number): string {
  const [y, m, d] = iso.split("-").map(Number);
  const date = new Date(Date.UTC(y, m - 1 + months, d));
  return date.toISOString().slice(0, 10);
}

/** How much is in doubt, with a row per review item and the shares for the bar. */
export function doubtView(state: StoryState) {
  const s = summarise(state);
  const items = reviewItems(state);
  const live = holdingsFor(state);
  return {
    total: s.review.inDoubt,
    owned: s.owned,
    rows: items.map((item) => ({
      id: item.id,
      name: live.find((h) => h.id === item.id)!.name,
      status: item.status,
      value: item.value,
      /** True share of everything owned, 0 to 1. */
      share: item.value === null ? 0 : item.value / s.owned,
    })),
  };
}

export interface AgeRow {
  id: string;
  name: string;
  source: string;
  months: number;
  limitMonths: number;
  past: boolean;
  label: string;
}

/** The chart runs from new to 40 months, so a year fills 30% of the track. */
export const AGE_SCALE_MONTHS = 40;

/** "Up to date", "9 months" or "3 years". */
export function ageLabel(months: number): string {
  if (months < 1) return "Up to date";
  if (months < 12) {
    const n = Math.round(months);
    return `${n} ${n === 1 ? "month" : "months"}`;
  }
  const years = Math.floor(months / 12);
  return `${years} ${years === 1 ? "year" : "years"}`;
}

/** How old each counted value is at AS_OF, the oldest first. The three other properties share one row. */
export function valueAges(state: StoryState): AgeRow[] {
  const rows: AgeRow[] = [];
  let grouped = false;
  for (const h of counted(holdingsFor(state))) {
    if (h.group === "otherProperties") {
      if (grouped) continue;
      grouped = true;
    }
    const months = ageInMonths(h.dated);
    const isGroup = h.group === "otherProperties";
    rows.push({
      id: isGroup ? "otherProperties" : h.id,
      name: isGroup ? otherProperties.name : h.name,
      source: isGroup ? otherProperties.source : h.id === "harbour" ? `${h.source}, in use now` : h.source,
      months,
      limitMonths: h.limitMonths,
      past: months > h.limitMonths,
      label: ageLabel(months),
    });
  }
  // Same age: the order the Overview lists them in, so Cash comes before shares.
  const place = (id: string) => (overviewOrder as readonly string[]).indexOf(id);
  return rows.sort((a, b) => b.months - a.months || place(a.id) - place(b.id));
}

/** Settled recently, newest first. A chosen Harbour House value joins the top. */
export function settledFor(state: StoryState) {
  const list: { holding: string; what: string; by: string; on: string }[] = [...settledRecently];
  if (state.harbour !== "open") {
    const { by, on } = harbourValues.chosen;
    const what = state.harbour === "lender" ? "The lender value was chosen" : "The appraisal was kept";
    list.unshift({ holding: "Harbour House", what, by, on });
  }
  return list;
}

// Add a statement for a holding on the review list

/** The note at the top of Add a statement, when it was opened for Art or the sailing boat. Anything else gives null. */
export function addNoteFor(id: string | undefined): { title: string; body: string } | null {
  const intro = `This demo has one sample statement, and it is for ${baseHoldings.find((h) => h.id === newStatement.holding)!.name}.`;
  if (id === "art") {
    return { title: "Art needs a new valuation", body: `${intro} In the real product you would add the art valuation here.` };
  }
  if (id === "boat") {
    return { title: "The sailing boat needs a value", body: `${intro} In the real product you would add the sailing boat's value here.` };
  }
  return null;
}
