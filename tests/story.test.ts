import { describe, expect, it } from "vitest";
import { changeDocuments, netWorthHistory, octoberNetWorth } from "../src/data/marlowe";
import {
  ageInMonths,
  chartScale,
  overviewSubtitle,
  reviewText,
  valuedSentence,
  checkStatement,
  clearState,
  groupTotals,
  holdingsFor,
  latestStatementsFor,
  netWorthByMonth,
  overviewRows,
  readState,
  reviewItems,
  startState,
  STORAGE_KEY,
  summarise,
  writeState,
  type HarbourChoice,
  type StatementChoice,
} from "../src/lib/story";

// The six rows from docs/SAMPLE_DATA.md, in thousands of pounds.
// [harbour, statement, owned, net worth, since October,
//  verified, %, estimated, %, disputed, %, out of date, %]
const rows: [HarbourChoice, StatementChoice, ...number[]][] = [
  ["open", "none", 146_000, 137_000, 1_000, 62_000, 42, 72_800, 50, 8_200, 6, 3_000, 2],
  ["appraisal", "none", 146_000, 137_000, 1_000, 62_000, 42, 81_000, 55, 0, 0, 3_000, 2],
  ["lender", "none", 145_200, 136_200, 200, 69_400, 48, 72_800, 50, 0, 0, 3_000, 2],
  ["open", "added", 146_600, 137_600, 1_600, 94_100, 64, 41_300, 28, 8_200, 6, 3_000, 2],
  ["appraisal", "added", 146_600, 137_600, 1_600, 94_100, 64, 49_500, 34, 0, 0, 3_000, 2],
  ["lender", "added", 145_800, 136_800, 800, 101_500, 70, 41_300, 28, 0, 0, 3_000, 2],
];

describe("totals for all six states", () => {
  it.each(rows)(
    "Harbour House %s, statement %s",
    (harbour, statement, owned, netWorth, since, ver, verP, est, estP, dis, disP, out, outP) => {
      const s = summarise({ harbour, statement });
      expect(s.owned).toBe(owned);
      expect(s.netWorth).toBe(netWorth);
      expect(s.sinceOctober).toBe(since);
      expect(s.byStatus.verified).toEqual({ amount: ver, percent: verP });
      expect(s.byStatus.estimated).toEqual({ amount: est, percent: estP });
      expect(s.byStatus.disputed).toEqual({ amount: dis, percent: disP });
      expect(s.byStatus.outdated).toEqual({ amount: out, percent: outP });
      expect(s.loans.amount).toBe(9_000);
    },
  );
});

describe("checking the new statement", () => {
  it("£800,000 does not add up and leaves a £100,000 gap", () => {
    expect(checkStatement(800)).toEqual({ computed: 32_200, closing: 32_100, gap: 100, addsUp: false });
  });

  it("£900,000 adds up", () => {
    expect(checkStatement(900)).toEqual({ computed: 32_100, closing: 32_100, gap: 0, addsUp: true });
  });

  it("adding it changes Private funds and remembers the old value", () => {
    const pf = holdingsFor({ ...startState, statement: "added" }).find((h) => h.id === "privateFunds")!;
    expect(pf).toMatchObject({ value: 32_100, was: 31_500, status: "verified", source: "Capital account", dated: "2026-11-30" });
    expect(holdingsFor(startState).find((h) => h.id === "privateFunds")!.was).toBeUndefined();
  });

  it("what this will change, from the lender state", () => {
    const before = summarise({ harbour: "lender", statement: "none" });
    const after = summarise({ harbour: "lender", statement: "added" });
    expect([before.netWorth, after.netWorth]).toEqual([136_200, 136_800]);
    expect([before.proven.percent, after.proven.percent]).toEqual([48, 70]);
  });
});

describe("what changed since October", () => {
  const steps = (harbour: HarbourChoice, statement: StatementChoice) =>
    summarise({ harbour, statement }).changes.steps.map((s) => [s.id, s.change]);

  it("only the steps that apply", () => {
    expect(steps("open", "none")).toEqual([["shares", 1_500], ["cash", -500]]);
    expect(steps("appraisal", "none")).toEqual([["shares", 1_500], ["cash", -500]]);
    expect(steps("lender", "none")).toEqual([["shares", 1_500], ["cash", -500], ["harbour", -800]]);
    expect(steps("open", "added")).toEqual([["shares", 1_500], ["cash", -500], ["privateFunds", 600]]);
    expect(steps("lender", "added")).toEqual([
      ["shares", 1_500],
      ["cash", -500],
      ["privateFunds", 600],
      ["harbour", -800],
    ]);
  });

  it.each(rows)("steps add up to the change in net worth: %s, %s", (harbour, statement) => {
    const s = summarise({ harbour, statement });
    const total = s.changes.steps.reduce((t, step) => t + step.change, 0);
    expect(octoberNetWorth + total).toBe(s.netWorth);
    expect(s.changes.up.amount + s.changes.down.amount).toBe(s.sinceOctober);
  });

  it("matches the What changed design (lender value, no statement)", () => {
    const c = summarise({ harbour: "lender", statement: "none" }).changes;
    expect(c.up).toEqual({ amount: 1_500, count: 1 });
    expect(c.down).toEqual({ amount: -1_300, count: 2 });
    expect(c.unmoved.reduce((t, h) => t + (h.value ?? 0), 0)).toBe(75_800);
  });

  it("the documents behind each change add up", () => {
    const close = (lines: readonly { amount: number }[]) => lines.reduce((t, l) => t + l.amount, 0);
    expect(close(changeDocuments.shares.lines)).toBe(44_100);
    expect(close(changeDocuments.cash.lines)).toBe(17_900);
  });

  it("October net worth agrees with the chart", () => {
    expect(netWorthHistory.at(-1)!.value).toBe(octoberNetWorth);
  });
});

describe("the rest of the Overview", () => {
  const start = summarise(startState);

  it("counts holdings, statements and review items", () => {
    expect([start.holdingCount, start.valuedCount, start.unvaluedCount]).toEqual([10, 9, 1]);
    expect(start.statements).toBe(24);
    expect(summarise({ ...startState, statement: "added" }).statements).toBe(25);
    expect(start.review.count).toBe(3);
    expect(summarise({ ...startState, harbour: "appraisal" }).review.count).toBe(2);
    expect(summarise({ ...startState, harbour: "lender" }).review.count).toBe(2);
  });

  it("cash within a month and loans", () => {
    expect(start.cashWithinMonth).toEqual({ amount: 62_000, percent: 42 });
    expect(start.loans).toEqual({ amount: 9_000, percent: 6 });
    expect(summarise({ ...startState, harbour: "lender" }).cashWithinMonth.percent).toBe(43);
  });

  it("time to cash", () => {
    expect(start.timeToCash).toEqual({ sameDay: 17_900, withinMonth: 44_100, withinYear: 6_000, longer: 78_000 });
    expect(summarise({ ...startState, harbour: "lender" }).timeToCash.longer).toBe(77_200);
  });

  it("who owns what", () => {
    expect(start.owners).toEqual([
      { name: "Marlowe Family Trust", amount: 75_600 },
      { name: "Family members", amount: 29_100 },
      { name: "Marlowe Holdings", amount: 41_300 },
    ]);
    const lender = summarise({ ...startState, harbour: "lender" }).owners;
    expect(lender.find((o) => o.name === "Family members")!.amount).toBe(28_300);
  });

  it("how much is in doubt", () => {
    expect(start.review.inDoubt).toEqual({ amount: 11_200, percent: 8 });
    expect(summarise({ ...startState, harbour: "appraisal" }).review.inDoubt.amount).toBe(3_000);
    expect(reviewItems(startState).map((r) => r.id)).toEqual(["harbour", "art", "boat"]);
  });

  it("three other properties share one row", () => {
    const rowsNow = overviewRows(startState);
    expect(rowsNow).toHaveLength(7);
    const other = rowsNow.find((r) => r.name === "Three other properties")!;
    expect(other.value).toBe(18_800);
    expect(other.source).toBe("Appraisals");
    expect(Math.round((other.value! * 100) / start.owned)).toBe(13);
  });

  it("the boat is listed but never counted", () => {
    const boat = holdingsFor(startState).find((h) => h.id === "boat")!;
    expect(boat.value).toBeNull();
    expect(overviewRows(startState).some((r) => r.id === "boat")).toBe(false);
  });

  it("holdings by kind", () => {
    expect(groupTotals(holdingsFor(startState), "kind")).toEqual([
      { name: "Cash and markets", amount: 62_000 },
      { name: "Private investments", amount: 54_000 },
      { name: "Property", amount: 27_000 },
      { name: "Other", amount: 3_000 },
    ]);
  });

  it("November on the chart is the current net worth", () => {
    expect(netWorthByMonth(startState).at(-1)).toEqual({ month: "Nov", year: 2026, value: 137_000 });
    expect(netWorthByMonth({ harbour: "lender", statement: "added" }).at(-1)!.value).toBe(136_800);
  });

  it("Harbour House follows the choice", () => {
    const h = (harbour: HarbourChoice) => holdingsFor({ ...startState, harbour }).find((x) => x.id === "harbour")!;
    expect(h("open")).toMatchObject({ value: 8_200, status: "disputed", source: "Appraisal" });
    expect(h("appraisal")).toMatchObject({ value: 8_200, status: "estimated", source: "Appraisal" });
    expect(h("lender")).toMatchObject({ value: 7_400, status: "verified", source: "Lender valuation", dated: "2026-11-18" });
  });
});

describe("how old each value is", () => {
  const age = (id: string, harbour: HarbourChoice = "open", statement: StatementChoice = "none") => {
    const h = holdingsFor({ harbour, statement }).find((x) => x.id === id)!;
    return { months: ageInMonths(h.dated), past: ageInMonths(h.dated) > h.limitMonths };
  };

  it("matches SAMPLE_DATA.md", () => {
    expect(age("cash").months).toBe(0);
    expect(age("shares").months).toBe(0);
    expect(Math.round(age("privateFunds").months)).toBe(2);
    expect(Math.round(age("company").months)).toBe(5);
    expect(Math.round(age("harbour").months)).toBe(9);
    expect(Math.round(age("fenwick").months)).toBe(9);
    expect(Math.floor(age("art").months / 12)).toBe(3);
    expect(age("harbour", "lender").months).toBeLessThan(1);
    expect(age("privateFunds", "open", "added").months).toBe(0);
  });

  it("only the art is past its limit", () => {
    const past = holdingsFor(startState).filter((h) => ageInMonths(h.dated) > h.limitMonths).map((h) => h.id);
    expect(past).toEqual(["art"]);
  });
});

describe("saving the state", () => {
  const memory = () => {
    const store = new Map<string, string>();
    return {
      getItem: (k: string) => store.get(k) ?? null,
      setItem: (k: string, v: string) => void store.set(k, v),
      removeItem: (k: string) => void store.delete(k),
    };
  };
  const broken = {
    getItem: () => {
      throw new Error("blocked");
    },
    setItem: () => {
      throw new Error("blocked");
    },
    removeItem: () => {
      throw new Error("blocked");
    },
  };

  it("saves, reads back and clears", () => {
    const s = memory();
    writeState({ harbour: "lender", statement: "added" }, s);
    expect(readState(s)).toEqual({ harbour: "lender", statement: "added" });
    clearState(s);
    expect(readState(s)).toEqual(startState);
  });

  it("carries on when storage fails", () => {
    expect(() => writeState(startState, broken)).not.toThrow();
    expect(() => clearState(broken)).not.toThrow();
    expect(readState(broken)).toEqual(startState);
    expect(readState(undefined)).toEqual(startState);
  });

  it("ignores anything it does not recognise", () => {
    const s = memory();
    s.setItem(STORAGE_KEY, "not json");
    expect(readState(s)).toEqual(startState);
    s.setItem(STORAGE_KEY, JSON.stringify({ harbour: "sold", statement: "added" }));
    expect(readState(s)).toEqual(startState);
  });
});

describe("sentences on the Overview", () => {
  it("subtitle and valued holdings follow the state", () => {
    expect(overviewSubtitle(startState)).toBe("Everything the family owns, 3 things need review");
    expect(overviewSubtitle({ ...startState, harbour: "lender" })).toBe("Everything the family owns, 2 things need review");
    expect(valuedSentence(startState)).toBe("9 holdings valued, 1 without a value");
  });

  it("review items", () => {
    expect(reviewText(startState).map((r) => [r.title, r.detail, r.action.label])).toEqual([
      ["Harbour House has two values", "Appraisal £8.20m, lender £7.40m. The appraisal is in use.", "Choose a value"],
      ["The art valuation is three years old", "£3.00m, last valued 14 November 2023.", "Add a valuation"],
      ["The sailing boat has no value yet", "It is listed but not counted in any total.", "Add a value"],
    ]);
    expect(reviewText({ ...startState, harbour: "appraisal" }).map((r) => r.id)).toEqual(["art", "boat"]);
  });

  it("chart scale is £125m to £140m in every state", () => {
    for (const [harbour, statement] of rows) {
      const scale = chartScale(netWorthByMonth({ harbour, statement }).map((p) => p.value));
      expect(scale).toEqual({ min: 125_000, max: 140_000, ticks: [140_000, 135_000, 130_000, 125_000] });
    }
  });
});

describe("latest statements", () => {
  it("shows four rows, and the new statement first once added", () => {
    const names = (statement: StatementChoice) => latestStatementsFor({ ...startState, statement }).map((s) => `${s.name} ${s.holding} ${s.added}`);
    expect(names("none")).toEqual([
      "Custodian statement Listed shares and bonds 2 Dec",
      "Bank statement Cash 1 Dec",
      "Lender valuation Harbour House 20 Nov",
      "Manager report Private funds 14 Oct",
    ]);
    expect(names("added")).toEqual([
      "Capital account Private funds 3 Dec",
      "Custodian statement Listed shares and bonds 2 Dec",
      "Bank statement Cash 1 Dec",
      "Lender valuation Harbour House 20 Nov",
    ]);
  });
});
