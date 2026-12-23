import { describe, expect, it } from "vitest";
import {
  AGE_SCALE_MONTHS,
  addNoteFor,
  ageLabel,
  doubtView,
  reviewCards,
  settledFor,
  valueAges,
  type HarbourChoice,
  type StatementChoice,
} from "../src/lib/story";
import { money, percent } from "../src/lib/format";

const all: [HarbourChoice, StatementChoice][] = [
  ["open", "none"], ["appraisal", "none"], ["lender", "none"],
  ["open", "added"], ["appraisal", "added"], ["lender", "added"],
];

describe("review cards", () => {
  it("lists three things at the start, the biggest first", () => {
    const cards = reviewCards({ harbour: "open", statement: "none" });
    expect(cards.map((c) => c.title)).toEqual([
      "Harbour House has two values",
      "The art valuation is three years old",
      "The sailing boat has no value yet",
    ]);
  });

  it("shows both Harbour House documents and the gap", () => {
    const [h] = reviewCards({ harbour: "open", statement: "none" });
    expect(h.evidence).toEqual([
      { label: "Appraisal", detail: "12 Mar 2026, page 6", value: "£8.20m", inUse: true },
      { label: "Lender valuation", detail: "18 Nov 2026, page 2", value: "£7.40m" },
    ]);
    expect(h.footer).toBe("The lender value would take £0.80m off net worth.");
    expect(h.action).toEqual({ label: "Choose a value", kind: "choose" });
  });

  it("says when the art valuation was due and how late it is", () => {
    const art = reviewCards({ harbour: "open", statement: "none" })[1];
    expect(art.evidence[0]).toEqual({ label: "Insurance valuation", detail: "14 Nov 2023, page 1", value: "£3.00m", inUse: true });
    expect(art.evidence[1]).toEqual({ label: "New valuation", detail: "Was due 14 Nov 2024", note: "Two years late" });
    expect(art.footer).toBe("£3.00m of net worth rests on this one document.");
  });

  it("names the boat without a value", () => {
    const boat = reviewCards({ harbour: "open", statement: "none" })[2];
    expect(boat.evidence).toEqual([{ label: "Insurance policy", detail: "2 Feb 2026, page 4", note: "Named, no value given" }]);
    expect(boat.footer).toBe("It is not counted in net worth.");
  });

  it("drops Harbour House once settled, in every state", () => {
    for (const [harbour, statement] of all) {
      const ids = reviewCards({ harbour, statement }).map((c) => c.id);
      expect(ids).toEqual(harbour === "open" ? ["harbour", "art", "boat"] : ["art", "boat"]);
    }
  });
});

describe("how much is in doubt", () => {
  it("is £11.20m, 8% at the start, and £3.00m, 2% once the house is settled", () => {
    for (const [harbour, statement] of all) {
      const d = doubtView({ harbour, statement });
      const expected = harbour === "open" ? "£11.20m" : "£3.00m";
      expect(money(d.total.amount)).toBe(expected);
      expect(percent(d.total.percent)).toBe(harbour === "open" ? "8%" : "2%");
    }
  });

  it("gives each row its true share of everything owned", () => {
    const d = doubtView({ harbour: "open", statement: "none" });
    expect(d.rows.map((r) => [r.name, r.value])).toEqual([["Harbour House", 8_200], ["Art", 3_000], ["Sailing boat", null]]);
    expect(d.rows[0].share).toBeCloseTo(8_200 / 146_000);
    expect(d.rows[2].share).toBe(0);
  });
});

describe("how old is each value", () => {
  it("labels ages in plain words", () => {
    expect(ageLabel(0)).toBe("Up to date");
    expect(ageLabel(0.4)).toBe("Up to date");
    expect(ageLabel(1)).toBe("1 month");
    expect(ageLabel(8.6)).toBe("9 months");
    expect(ageLabel(36.5)).toBe("3 years");
  });

  it("matches SAMPLE_DATA.md at the start, the oldest first", () => {
    const rows = valueAges({ harbour: "open", statement: "none" });
    expect(rows.map((r) => [r.name, r.label, r.past])).toEqual([
      ["Art", "3 years", true],
      ["Three other properties", "9 months", false],
      ["Harbour House", "9 months", false],
      ["Family company", "5 months", false],
      ["Private funds", "2 months", false],
      ["Cash", "Up to date", false],
      ["Listed shares and bonds", "Up to date", false],
    ]);
    expect(rows[2].source).toBe("Appraisal, in use now");
    // A year fills 30% of the track.
    expect((12 / AGE_SCALE_MONTHS) * 100).toBe(30);
  });

  it("updates with the lender value and the new statement", () => {
    const rows = valueAges({ harbour: "lender", statement: "added" });
    const harbour = rows.find((r) => r.id === "harbour")!;
    const funds = rows.find((r) => r.id === "privateFunds")!;
    expect([harbour.label, harbour.source]).toEqual(["Up to date", "Lender valuation, in use now"]);
    expect([funds.label, funds.source]).toEqual(["Up to date", "Capital account"]);
  });

  it("never lists the boat, and keeps every age on the chart", () => {
    for (const [harbour, statement] of all) {
      const rows = valueAges({ harbour, statement });
      expect(rows).toHaveLength(7);
      expect(rows.every((r) => r.months <= AGE_SCALE_MONTHS)).toBe(true);
    }
  });
});

describe("settled recently", () => {
  it("adds the Harbour House choice to the top, and takes it away again", () => {
    expect(settledFor({ harbour: "open", statement: "none" })).toHaveLength(3);
    expect(settledFor({ harbour: "lender", statement: "none" })[0]).toEqual({
      holding: "Harbour House", what: "The lender value was chosen", by: "Ruth", on: "3 Dec",
    });
    expect(settledFor({ harbour: "appraisal", statement: "none" })[0].what).toBe("The appraisal was kept");
  });
});

describe("add a statement for a holding", () => {
  it("links Art and the boat to their own Add a statement page", () => {
    const cards = reviewCards({ harbour: "open", statement: "none" });
    expect(cards.map((c) => c.action.href)).toEqual([undefined, "/add?for=art", "/add?for=boat"]);
  });

  it("says what each needs, and that the sample is for Private funds", () => {
    expect(addNoteFor("art")).toEqual({
      title: "Art needs a new valuation",
      body: "This demo has one sample statement, and it is for Private funds. In the real product you would add the art valuation here.",
    });
    expect(addNoteFor("boat")?.title).toBe("The sailing boat needs a value");
    expect(addNoteFor("boat")?.body).toContain("add the sailing boat's value here.");
  });

  it("shows the normal page for anything else", () => {
    for (const id of [undefined, "", "harbour", "xyz", "Art"]) expect(addNoteFor(id)).toBeNull();
  });
});
