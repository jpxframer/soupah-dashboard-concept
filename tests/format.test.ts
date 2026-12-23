import { describe, expect, it } from "vitest";
import { change, longDate, money, percent, pounds, shortDate, signedMoney, UNKNOWN } from "../src/lib/format";

describe("format", () => {
  it("money in millions", () => {
    expect(money(137_000)).toBe("£137.00m");
    expect(money(44_100)).toBe("£44.10m");
    expect(money(-800)).toBe("\u2212£0.80m");
  });

  it("never shows £0.00m for something unknown", () => {
    expect(money(null)).toBe(UNKNOWN);
    expect(UNKNOWN).toBe("£\u2013");
    expect(change(null)).toBe(UNKNOWN);
  });

  it("changes", () => {
    expect(signedMoney(1_000)).toBe("+£1.00m");
    expect(signedMoney(-500)).toBe("\u2212£0.50m");
    expect(change(0)).toBe("No change");
    expect(change(1_500)).toBe("+£1.50m");
  });

  it("pounds as printed", () => {
    expect(pounds(42_600)).toBe("£42,600,000");
    expect(pounds(-1_750)).toBe("\u2212£1,750,000");
    expect(pounds(900)).toBe("£900,000");
  });

  it("percent and dates", () => {
    expect(percent(42)).toBe("42%");
    expect(shortDate("2026-11-30")).toBe("30 Nov 2026");
    expect(shortDate("2026-03-12")).toBe("12 Mar 2026");
    expect(longDate("2023-11-14")).toBe("14 November 2023");
  });
});
