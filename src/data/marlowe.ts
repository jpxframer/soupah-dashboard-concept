// The Marlowe family's sample data. Everything here is invented.
// Money is in whole thousands of pounds: 44_100 is £44.10m.
// Totals are never stored here. src/lib/story.ts works them out.

export type Status = "verified" | "estimated" | "disputed" | "outdated" | "none";

export type Kind = "Cash and markets" | "Private investments" | "Property" | "Other";

export type Owner = "Marlowe Family Trust" | "Marlowe Holdings" | "Family members";

export type HoldingId =
  | "shares"
  | "cash"
  | "privateFunds"
  | "company"
  | "harbour"
  | "fenwick"
  | "millLane"
  | "quay"
  | "art"
  | "boat";

/** How soon a holding could become cash. */
export type TimeToCash = "sameDay" | "withinMonth" | "longer";

export interface Holding {
  id: HoldingId;
  name: string;
  kind: Kind;
  owner: Owner;
  /** The document the value comes from. */
  source: string;
  /** Date of that document, as YYYY-MM-DD. */
  dated: string;
  status: Status;
  /** Thousands of pounds. null means no value is known, so it is never counted. */
  value: number | null;
  /** Value on 31 October 2026, thousands of pounds. */
  october: number | null;
  /** How old the value may get before a new document is needed. */
  limitMonths: number;
  timeToCash: TimeToCash;
  /** Fenwick Court, Mill Lane and Quay Street share one row on the Overview. */
  group?: "otherProperties";
}

/** The date every age is measured from. */
export const AS_OF = "2026-11-30";

/** Holdings as they are at the start of the demo. */
export const holdings: readonly Holding[] = [
  {
    id: "shares",
    name: "Listed shares and bonds",
    kind: "Cash and markets",
    owner: "Marlowe Family Trust",
    source: "Custodian statement",
    dated: "2026-11-30",
    status: "verified",
    value: 44_100,
    october: 42_600,
    limitMonths: 1,
    timeToCash: "withinMonth",
  },
  {
    id: "cash",
    name: "Cash",
    kind: "Cash and markets",
    owner: "Family members",
    source: "Bank statement",
    dated: "2026-11-30",
    status: "verified",
    value: 17_900,
    october: 18_400,
    limitMonths: 1,
    timeToCash: "sameDay",
  },
  {
    id: "privateFunds",
    name: "Private funds",
    kind: "Private investments",
    owner: "Marlowe Family Trust",
    source: "Manager report",
    dated: "2026-09-30",
    status: "estimated",
    value: 31_500,
    october: 31_500,
    limitMonths: 3,
    timeToCash: "longer",
  },
  {
    id: "company",
    name: "Family company",
    kind: "Private investments",
    owner: "Marlowe Holdings",
    source: "Accountant's valuation",
    dated: "2026-06-30",
    status: "estimated",
    value: 22_500,
    october: 22_500,
    limitMonths: 12,
    timeToCash: "longer",
  },
  {
    id: "harbour",
    name: "Harbour House",
    kind: "Property",
    owner: "Family members",
    source: "Appraisal",
    dated: "2026-03-12",
    status: "disputed",
    value: 8_200,
    october: 8_200,
    limitMonths: 12,
    timeToCash: "longer",
  },
  {
    id: "fenwick",
    name: "Fenwick Court",
    kind: "Property",
    owner: "Marlowe Holdings",
    source: "Appraisal",
    dated: "2026-03-10",
    status: "estimated",
    value: 7_600,
    october: 7_600,
    limitMonths: 12,
    timeToCash: "longer",
    group: "otherProperties",
  },
  {
    id: "millLane",
    name: "Mill Lane",
    kind: "Property",
    owner: "Marlowe Holdings",
    source: "Appraisal",
    dated: "2026-03-10",
    status: "estimated",
    value: 6_400,
    october: 6_400,
    limitMonths: 12,
    timeToCash: "longer",
    group: "otherProperties",
  },
  {
    id: "quay",
    name: "Quay Street",
    kind: "Property",
    owner: "Marlowe Holdings",
    source: "Appraisal",
    dated: "2026-03-10",
    status: "estimated",
    value: 4_800,
    october: 4_800,
    limitMonths: 12,
    timeToCash: "longer",
    group: "otherProperties",
  },
  {
    id: "art",
    name: "Art",
    kind: "Other",
    owner: "Family members",
    source: "Insurance valuation",
    dated: "2023-11-14",
    status: "outdated",
    value: 3_000,
    october: 3_000,
    limitMonths: 12,
    timeToCash: "longer",
  },
  {
    id: "boat",
    name: "Sailing boat",
    kind: "Other",
    owner: "Family members",
    source: "Insurance policy",
    dated: "2026-02-02",
    status: "none",
    value: null,
    october: null,
    limitMonths: 12,
    timeToCash: "longer",
  },
];

/** Name and source used for the three grouped properties on the Overview. */
export const otherProperties = {
  name: "Three other properties",
  source: "Appraisals",
};

/** The two values for Harbour House. */
export const harbourValues = {
  appraisal: { value: 8_200, source: "Appraisal", dated: "2026-03-12", page: 6, note: "after a visit" },
  lender: { value: 7_400, source: "Lender valuation", dated: "2026-11-18", page: 2, note: "done without a visit" },
  /** The loan secured on Harbour House, thousands of pounds. */
  loan: 4_000,
  /** When the value was chosen, for What changed. */
  chosen: { by: "Ruth", on: "3 Dec" },
} as const;

/**
 * The new statement for Private funds.
 * The distributions figure is printed faintly, so the app asks which one it is.
 */
export const newStatement = {
  holding: "privateFunds" as HoldingId,
  manager: "Northgate Capital Partners",
  title: "Capital account statement",
  source: "Capital account",
  dated: "2026-11-30",
  page: 2,
  pages: 5,
  opening: 31_500,
  contributions: 300,
  /** The two readings of the faint figure. Only the first one is right. */
  distributionsOptions: [900, 800] as const,
  gain: 1_200,
  closing: 32_100,
  /** Who added it, for What changed. */
  added: { by: "Ruth", on: "3 Dec" },
  /** How it shows in Latest statements once added. */
  latest: { name: "Capital account", holding: "Private funds", added: "3 Dec" },
};

/** Loans, thousands of pounds. */
export const loans = [
  { name: "Three other properties", amount: 5_000, fixedUntil: "March 2029" },
  { name: "Harbour House", amount: 4_000, fixedUntil: "June 2028" },
] as const;

/** Net worth at the end of each month, thousands of pounds. November is always worked out. */
export const netWorthHistory = [
  { month: "Dec", year: 2025, value: 128_400 },
  { month: "Jan", year: 2026, value: 129_100 },
  { month: "Feb", year: 2026, value: 128_700 },
  { month: "Mar", year: 2026, value: 130_200 },
  { month: "Apr", year: 2026, value: 131_000 },
  { month: "May", year: 2026, value: 130_600 },
  { month: "Jun", year: 2026, value: 132_100 },
  { month: "Jul", year: 2026, value: 133_000 },
  { month: "Aug", year: 2026, value: 132_800 },
  { month: "Sep", year: 2026, value: 134_500 },
  { month: "Oct", year: 2026, value: 136_000 },
] as const;

/** Net worth on 31 October 2026, the start of "What changed". */
export const octoberNetWorth = 136_000;

/** Part of Private funds that could be cash within a year. */
export const privateFundsWithinYear = 6_000;

/** Statements on file before the new one is added. */
export const statementsOnFile = 24;

/** The documents behind each change since October, thousands of pounds. */
export const changeDocuments = {
  shares: {
    document: "Custodian statement",
    page: 3,
    lines: [
      { label: "Opening value", amount: 42_600 },
      { label: "Money added", amount: 400 },
      { label: "Market gain", amount: 1_100 },
    ],
    closingLabel: "Closing value",
    added: { by: "Ruth", on: "2 Dec" },
  },
  cash: {
    document: "Bank statement",
    page: 1,
    lines: [
      { label: "Opening balance", amount: 18_400 },
      { label: "Money in", amount: 1_250 },
      { label: "Money out", amount: -1_750 },
    ],
    closingLabel: "Closing balance",
    added: { by: "Ruth", on: "1 Dec" },
  },
} as const;

/** Short labels inside the big blocks of the Holdings bar. */
export const barNames: Partial<Record<HoldingId, string>> = {
  shares: "Shares",
  cash: "Cash",
  privateFunds: "Funds",
  company: "Company",
};

/** Short names for the What changed chart. */
export const shortNames: Partial<Record<HoldingId, string>> = {
  shares: "Shares",
  cash: "Cash",
  privateFunds: "Private funds",
  harbour: "Harbour House",
};

/** Latest statements on the Overview, newest first. */
export const latestStatements = [
  { name: "Custodian statement", holding: "Listed shares and bonds", added: "2 Dec" },
  { name: "Bank statement", holding: "Cash", added: "1 Dec" },
  { name: "Lender valuation", holding: "Harbour House", added: "20 Nov" },
  { name: "Manager report", holding: "Private funds", added: "14 Oct" },
] as const;

/** Statements expected next, on Add a statement. */
export const expectedStatements = [
  { id: "privateFunds", holding: "Private funds", document: "Quarterly report", due: "Due now", late: false },
  { id: "art", holding: "Art", document: "New valuation", due: "Late", late: true },
  { id: "cash", holding: "Cash", document: "Bank statement", due: "1 Jan", late: false },
  { id: "shares", holding: "Listed shares and bonds", document: "Custodian statement", due: "2 Jan", late: false },
] as const;

/** Statements added recently, on Add a statement. */
export const recentStatements = [
  { document: "Custodian statement", holding: "Listed shares and bonds", figures: 9, by: "Ruth", on: "2 Dec" },
  { document: "Bank statement", holding: "Cash", figures: 6, by: "Ruth", on: "1 Dec" },
  { document: "Lender valuation", holding: "Harbour House", figures: 3, by: "Ruth", on: "20 Nov" },
] as const;

/** The sample statement as it shows while being read. */
export const sampleFile = { name: "Capital account, November.pdf", looksLike: "Private funds", figures: 5 };

/** The page each review item rests on, on the Review list. */
export const reviewPages = {
  art: 1,
  boat: 4,
} as const;

/** Problems settled recently, on the Review list. */
export const settledRecently = [
  { holding: "Listed shares and bonds", what: "A missing page was added", by: "Ruth", on: "2 Dec" },
  { holding: "Cash", what: "Two accounts were matched", by: "Ruth", on: "1 Dec" },
  { holding: "Family company", what: "A wrong date was corrected", by: "Ruth", on: "24 Nov" },
] as const;

/** Rows on the Overview, in this order. "otherProperties" is the grouped row. */
export const overviewOrder = ["cash", "shares", "privateFunds", "company", "otherProperties", "harbour", "art"] as const;

/** Labels for the Time to cash card. */
export const timeToCashLabels = [
  { key: "sameDay", label: "Same day", detail: "Cash" },
  { key: "withinMonth", label: "Within a month", detail: "Listed shares and bonds" },
  { key: "withinYear", label: "Within a year", detail: "Part of private funds" },
  { key: "longer", label: "Longer", detail: "Property, company, funds, art" },
] as const;

/** Owners on the Who owns what card, in this order. */
export const ownerLabels = [
  { owner: "Marlowe Family Trust", detail: "Shares, bonds and private funds" },
  { owner: "Marlowe Holdings", detail: "Family company, three properties" },
  { owner: "Family members", detail: "Cash, Harbour House and art" },
] as const satisfies readonly { owner: Owner; detail: string }[];

export const family ={ name: "Marlowe family", user: "Ruth Marlowe", role: "Editor" };

/** Statements suggested to a family with nothing added yet, on the empty Overview. */
export const startingStatements = [
  { document: "Bank statement", fills: "Fills in your cash" },
  { document: "Custodian statement", fills: "Fills in shares and bonds" },
  { document: "Property appraisal", fills: "Fills in a home or building" },
  { document: "Loan agreement", fills: "Fills in what you owe" },
] as const;

/** What each status means, on the empty Overview. */
export const statusMeanings = [
  { status: "verified", meaning: "A recent document backs the figure." },
  { status: "estimated", meaning: "Carried forward from the last report or appraisal." },
  { status: "disputed", meaning: "Two documents give different values." },
  { status: "outdated", meaning: "The document is older than its limit." },
] as const;
