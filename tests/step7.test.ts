import { describe, expect, it } from "vitest";
import {
  barBlocks,
  csvFileName,
  holdingsCsv,
  holdingsView,
  statusFilters,
  summarise,
  type HarbourChoice,
  type StatementChoice,
  type StatusFilter,
} from "../src/lib/story";

const states: [HarbourChoice, StatementChoice, number][] = [
  ["open", "none", 146_000],
  ["appraisal", "none", 146_000],
  ["lender", "none", 145_200],
  ["open", "added", 146_600],
  ["appraisal", "added", 146_600],
  ["lender", "added", 145_800],
];

describe("Holdings in all six states", () => {
  for (const [harbour, statement, owned] of states) {
    const state = { harbour, statement };
    it(`${harbour}/${statement}: all ten holdings, total £${owned / 1000}m`, () => {
      const v = holdingsView(state, "all", "", "kind");
      expect(v.rows).toHaveLength(10);
      expect(v.total).toBe(owned);
      expect(v.rows.find((r) => r.id === "boat")?.value).toBeNull();
      expect(v.rows.map((r) => r.name)).toEqual(
        expect.arrayContaining(["Fenwick Court", "Mill Lane", "Quay Street", "Sailing boat"]),
      );
    });

    it(`${harbour}/${statement}: the bar is nine blocks that are their true shares`, () => {
      const blocks = barBlocks(state);
      expect(blocks).toHaveLength(9);
      expect(blocks.reduce((t, b) => t + b.share, 0)).toBeCloseTo(1, 10);
      for (const b of blocks) expect(b.share).toBeCloseTo(b.value / owned, 10);
    });

    it(`${harbour}/${statement}: every filter with every grouping adds up`, () => {
      for (const f of statusFilters(state)) {
        for (const by of ["kind", "owner"] as const) {
          const v = holdingsView(state, f.id, "", by);
          expect(v.rows).toHaveLength(f.count);
          expect(v.groups.reduce((t, g) => t + g.total, 0)).toBe(v.total);
          expect(v.groups.reduce((t, g) => t + g.rows.length, 0)).toBe(v.rows.length);
        }
      }
      const statusTotals = statusFilters(state)
        .filter((f) => f.id !== "all")
        .reduce((t, f) => t + holdingsView(state, f.id, "", "kind").total, 0);
      expect(statusTotals).toBe(summarise(state).owned);
    });
  }

  it("counts statuses, and Disputed leaves once the house is settled", () => {
    const counts = (h: HarbourChoice, s: StatementChoice) =>
      Object.fromEntries(statusFilters({ harbour: h, statement: s }).map((f) => [f.id, f.count]));
    expect(counts("open", "none")).toEqual({ all: 10, verified: 2, estimated: 5, disputed: 1, outdated: 1, none: 1 });
    expect(counts("appraisal", "none")).toEqual({ all: 10, verified: 2, estimated: 6, outdated: 1, none: 1 });
    expect(counts("lender", "added")).toEqual({ all: 10, verified: 4, estimated: 4, outdated: 1, none: 1 });
  });

  it("groups by kind and by owner with the right subtotals", () => {
    const kind = holdingsView({ harbour: "open", statement: "none" }, "all", "", "kind").groups.map((g) => [g.name, g.total]);
    expect(kind).toEqual([
      ["Cash and markets", 62_000],
      ["Private investments", 54_000],
      ["Property", 27_000],
      ["Other", 3_000],
    ]);
    const added = holdingsView({ harbour: "lender", statement: "added" }, "all", "", "kind").groups.map((g) => g.total);
    expect(added).toEqual([62_000, 54_600, 26_200, 3_000]);
    const owner = holdingsView({ harbour: "open", statement: "none" }, "all", "", "owner").groups.map((g) => g.name);
    expect(owner).toEqual(["Marlowe Family Trust", "Family members", "Marlowe Holdings"]);
  });

  it("searches name, owner, source and kind, together with the filter", () => {
    const s = { harbour: "open", statement: "none" } as const;
    expect(holdingsView(s, "all", "  MILL ", "kind").rows.map((r) => r.name)).toEqual(["Mill Lane"]);
    expect(holdingsView(s, "all", "appraisal", "kind").rows).toHaveLength(4);
    expect(holdingsView(s, "estimated", "appraisal", "kind").rows).toHaveLength(3);
    expect(holdingsView(s, "verified", "appraisal", "kind").rows).toHaveLength(0);
    expect(holdingsView(s, "all", "property", "kind").rows).toHaveLength(4);
  });

  it("shows was £31.50m once the statement is added", () => {
    const funds = holdingsView({ harbour: "open", statement: "added" }, "all", "", "kind").rows.find((r) => r.id === "privateFunds")!;
    expect(funds).toMatchObject({ value: 32_100, was: 31_500, status: "verified", source: "Capital account" });
  });
});

describe("Download", () => {
  const state = { harbour: "open", statement: "none" } as const;
  const v = holdingsView(state, "all" as StatusFilter, "", "kind");
  const csv = holdingsCsv(v.rows, v.owned);
  const lines = csv.slice(1).trimEnd().split("\r\n");

  it("starts with a byte order mark so Excel reads £, and uses Windows line endings", () => {
    expect(csv.charCodeAt(0)).toBe(0xfeff);
    expect(csv.endsWith("\r\n")).toBe(true);
    expect(lines[0]).toBe("Holding,Kind,Owner,Source,Dated,Status,Share of everything owned,Value (£)");
  });

  it("has one line per row shown, whole pounds and ISO dates", () => {
    expect(lines).toHaveLength(11);
    expect(lines[1]).toBe("Listed shares and bonds,Cash and markets,Marlowe Family Trust,Custodian statement,2026-11-30,Verified,30%,44100000");
    expect(lines.at(-1)).toBe("Sailing boat,Other,Family members,Insurance policy,2026-02-02,No value,Not counted,Not counted");
    expect(lines.find((l) => l.startsWith("Family company"))).toContain("Accountant's valuation");
  });

  it("contains only the rows being looked at", () => {
    const only = holdingsView(state, "disputed", "", "kind");
    expect(holdingsCsv(only.rows, only.owned).trimEnd().split("\r\n")).toHaveLength(2);
  });

  it("is named after the date of the figures", () => {
    expect(csvFileName()).toBe("holdings-2026-11-30.csv");
  });
});
