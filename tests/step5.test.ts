import { describe, expect, it } from "vitest";
import { octoberNetWorth } from "../src/data/marlowe";
import * as story from "../src/lib/story";
import {
  changeDocumentsFor,
  harbourButton,
  harbourEffects,
  harbourGapSentence,
  harbourMessage,
  harbourOptions,
  holdingsFor,
  movedHeadline,
  summarise,
  unmovedRows,
  waterfall,
  type HarbourChoice,
  type StatementChoice,
} from "../src/lib/story";

const all: [HarbourChoice, StatementChoice][] = [
  ["open", "none"],
  ["appraisal", "none"],
  ["lender", "none"],
  ["open", "added"],
  ["appraisal", "added"],
  ["lender", "added"],
];

describe("Choose a value", () => {
  it("says how far apart the two documents are", () => {
    expect(harbourGapSentence()).toBe("Two documents are £0.80m apart");
  });

  it("labels the button by the choice", () => {
    expect(harbourButton("lender")).toBe("Use £7.40m");
    expect(harbourButton("appraisal")).toBe("Use £8.20m");
    expect(harbourButton("open")).toBe("Leave as disputed");
    expect(harbourMessage("lender")).toBe("Harbour House is now £7.40m");
  });

  it("shows the design's What changes rows when moving from disputed to the lender value", () => {
    const rows = harbourEffects({ harbour: "open", statement: "none" }, "lender");
    expect(rows.map((r) => [r.label, r.before, r.after])).toEqual([
      ["Harbour House", "£8.20m", "£7.40m"],
      ["Net worth", "£137.00m", "£136.20m"],
      ["Loan against the house", "49%", "54%"],
      ["Proven by documents", "42%", "48%"],
      ["Status", "Disputed", "Verified"],
    ]);
  });

  it("works out What changes from the current state, not fixed numbers", () => {
    const rows = harbourEffects({ harbour: "open", statement: "added" }, "lender");
    expect(rows[1]).toMatchObject({ before: "£137.60m", after: "£136.80m" });
    expect(rows[3]).toMatchObject({ before: "64%", after: "70%" });
    const same = harbourEffects({ harbour: "lender", statement: "none" }, "lender");
    expect(same.every((r) => r.before === r.after)).toBe(true);
  });

  it("marks the appraisal as in use only while it is", () => {
    expect(harbourOptions({ harbour: "open", statement: "none" })[0].detail).toMatch(/^In use now/);
    expect(harbourOptions({ harbour: "lender", statement: "none" })[0].detail).not.toMatch(/In use now/);
  });
});

describe("What changed, in all six states", () => {
  for (const [harbour, statement] of all) {
    const state = { harbour, statement };
    const s = summarise(state);

    it(`${harbour} / ${statement}: the steps add up from October to now`, () => {
      const w = waterfall(state);
      expect(w.start).toBe(octoberNetWorth);
      expect(w.end).toBe(s.netWorth);
      expect(w.steps.reduce((t, x) => t + x.change, 0)).toBe(s.sinceOctober);
      expect(s.changes.up.amount + s.changes.down.amount).toBe(s.sinceOctober);
    });

    it(`${harbour} / ${statement}: the headline counts the holdings that moved`, () => {
      const n = 2 + (harbour === "lender" ? 1 : 0) + (statement === "added" ? 1 : 0);
      expect(s.changes.steps).toHaveLength(n);
      expect(movedHeadline(state)).toBe(`${["", "", "Two", "Three", "Four"][n]} holdings moved net worth`);
    });

    it(`${harbour} / ${statement}: moved and unmoved add up to everything counted`, () => {
      const moved = holdingsFor(state).filter((h) => (h.change ?? 0) !== 0);
      const total = [...moved, ...unmovedRows(state)].reduce((t, h) => t + (h.value ?? 0), 0);
      expect(total).toBe(s.owned);
    });

    it(`${harbour} / ${statement}: each document ends at the value in use`, () => {
      const values = new Map(holdingsFor(state).map((h) => [h.id, h.value]));
      for (const d of changeDocumentsFor(state)) {
        expect(d.result.amount).toBe(values.get(d.id));
        // The house card shows both values and their difference: appraisal plus difference is the lender value.
        const lines = d.id === "harbour" ? [d.lines[0], d.lines[2]] : d.lines;
        expect(lines.reduce((t, l) => t + l.amount, 0)).toBe(d.result.amount);
      }
    });
  }

  it("matches the design with the lender value", () => {
    const state = { harbour: "lender", statement: "none" } as const;
    expect(movedHeadline(state)).toBe("Three holdings moved net worth");
    const u = unmovedRows(state);
    expect(u.map((h) => h.name)).toEqual(["Private funds", "Family company", "Three other properties", "Art"]);
    expect(u.reduce((t, h) => t + (h.value ?? 0), 0)).toBe(75_800);
    expect(summarise(state).changes.down).toEqual({ amount: -1_300, count: 2 });
  });
});

describe("The message and the reason", () => {
  it("says how net worth moved, from the state", () => {
    const { changeLine } = story;
    expect(changeLine({ harbour: "open", statement: "none" }, { harbour: "lender", statement: "none" })).toBe(
      "Net worth went from £137.00m to £136.20m",
    );
    expect(changeLine({ harbour: "open", statement: "added" }, { harbour: "lender", statement: "added" })).toBe(
      "Net worth went from £137.60m to £136.80m",
    );
    expect(changeLine({ harbour: "lender", statement: "none" }, { harbour: "open", statement: "none" })).toBe(
      "Net worth went from £136.20m to £137.00m",
    );
  });

  it("says what changed when net worth did not", () => {
    const { changeLine } = story;
    expect(changeLine({ harbour: "open", statement: "none" }, { harbour: "appraisal", statement: "none" })).toBe(
      "Status is now Estimated",
    );
    expect(changeLine({ harbour: "appraisal", statement: "none" }, { harbour: "open", statement: "none" })).toBe(
      "Status is now Disputed",
    );
  });

  it("keeps a reason as plain text, trimmed and at most 140 characters", () => {
    const { cleanReason, readState, STORAGE_KEY } = story;
    expect(cleanReason("  The lender visited  ")).toBe("The lender visited");
    expect(cleanReason("   ")).toBeUndefined();
    expect(cleanReason(42)).toBeUndefined();
    expect(cleanReason("x".repeat(200))).toHaveLength(140);
    const memory = new Map<string, string>();
    const storage = { getItem: (k: string) => memory.get(k) ?? null, setItem: (k: string, v: string) => void memory.set(k, v), removeItem: (k: string) => void memory.delete(k) };
    memory.set(STORAGE_KEY, JSON.stringify({ harbour: "lender", statement: "none", reason: "<b>" + "y".repeat(300) }));
    const read = readState(storage);
    expect(read.reason).toHaveLength(140);
    expect(read.reason!.startsWith("<b>")).toBe(true);
    memory.set(STORAGE_KEY, JSON.stringify({ harbour: "lender", statement: "none", reason: { evil: true } }));
    expect(readState(storage)).toEqual({ harbour: "lender", statement: "none" });
  });

  it("shows the reason on the Harbour House document", () => {
    const docs = changeDocumentsFor({ harbour: "lender", statement: "none", reason: "Lender visited in November" });
    expect(docs.find((d) => d.id === "harbour")?.note).toBe("Lender visited in November");
    expect(changeDocumentsFor({ harbour: "lender", statement: "none" }).find((d) => d.id === "harbour")?.note).toBeUndefined();
  });
});
