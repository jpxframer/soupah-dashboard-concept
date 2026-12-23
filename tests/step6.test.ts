import { describe, expect, it } from "vitest";
import {
  checkMessage,
  expectedFor,
  pageLines,
  readRows,
  recentFor,
  statementEffects,
  statementMessage,
  readState,
  STORAGE_KEY,
} from "../src/lib/story";

const none = { harbour: "open", statement: "none" } as const;
const added = { harbour: "open", statement: "added" } as const;

describe("Add a statement", () => {
  it("moves Private funds from Expected next to Added recently", () => {
    expect(expectedFor(none).map((e) => e.holding)).toContain("Private funds");
    expect(expectedFor(added).map((e) => e.holding)).not.toContain("Private funds");
    expect(recentFor(none)).toHaveLength(3);
    expect(recentFor(added)[0]).toMatchObject({ document: "Capital account", holding: "Private funds", figures: 5 });
  });

  it("remembers that the sample was opened, and nothing else unknown", () => {
    const memory = new Map<string, string>();
    const storage = { getItem: (k: string) => memory.get(k) ?? null, setItem: (k: string, v: string) => void memory.set(k, v), removeItem: (k: string) => void memory.delete(k) };
    memory.set(STORAGE_KEY, JSON.stringify({ ...none, opened: true, extra: 1 }));
    expect(readState(storage)).toEqual({ ...none, opened: true });
    memory.set(STORAGE_KEY, JSON.stringify({ ...none, opened: "yes" }));
    expect(readState(storage)).toEqual(none);
  });
});

describe("Check the figures", () => {
  it("prints the page as the statement does", () => {
    expect(pageLines().map((l) => l.amount)).toEqual(["31,500,000", "300,000", "(900,000)", "1,200,000", "32,100,000"]);
    expect(pageLines().find((l) => l.faint)?.id).toBe("distributions");
  });

  it("is not sure until a figure is chosen", () => {
    expect(readRows(null).find((r) => r.id === "distributions")).toMatchObject({ value: "Not sure", unsure: true });
    expect(readRows(900).find((r) => r.id === "distributions")?.value).toBe("£900,000");
    expect(checkMessage(null)).toMatchObject({ kind: "confirm", pill: "1 to confirm" });
  });

  it("£800,000 does not add up, with a £100,000 gap", () => {
    const m = checkMessage(800);
    expect(m.kind).toBe("gap");
    expect(m.pill).toBe("Does not add up");
    expect(m.text).toContain("£100,000 gap");
    expect(m.text).toContain("£32,200,000");
  });

  it("£900,000 is all checked", () => {
    expect(checkMessage(900)).toMatchObject({ kind: "ok", pill: "All checked" });
  });

  it("works out What this will change from the current state", () => {
    const rows = (s: Parameters<typeof statementEffects>[0]) => statementEffects(s).map((r) => `${r.label} ${r.before} ${r.after}`);
    expect(rows(none)).toEqual([
      "Private funds £31.50m £32.10m",
      "Net worth £137.00m £137.60m",
      "Proven by documents 42% 64%",
      "Status Estimated Verified",
    ]);
    expect(rows({ harbour: "lender", statement: "none" })).toEqual([
      "Private funds £31.50m £32.10m",
      "Net worth £136.20m £136.80m",
      "Proven by documents 48% 70%",
      "Status Estimated Verified",
    ]);
    expect(statementMessage(none)).toBe("Private funds is now £32.10m");
  });
});

describe("Keeping the appraisal with a reason", () => {
  it("shows who chose it and why, only for the appraisal with a reason", async () => {
    const { keptAppraisalNote } = await import("../src/lib/story");
    expect(keptAppraisalNote({ harbour: "appraisal", statement: "none", reason: "Visited in March" })).toEqual({
      footer: "Chosen by Ruth, 3 Dec",
      note: "Visited in March",
    });
    expect(keptAppraisalNote({ harbour: "appraisal", statement: "none" })).toBeNull();
    expect(keptAppraisalNote({ harbour: "lender", statement: "none", reason: "x" })).toBeNull();
  });
});
