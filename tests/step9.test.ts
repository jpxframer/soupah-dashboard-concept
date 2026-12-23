import { describe, expect, it } from "vitest";
import { readState, writeState, summarise } from "../src/lib/story";

function memory() {
  const data = new Map<string, string>();
  return {
    getItem: (k: string) => data.get(k) ?? null,
    setItem: (k: string, v: string) => void data.set(k, v),
    removeItem: (k: string) => void data.delete(k),
  };
}

describe("the empty state", () => {
  it("is kept with the choices, and leaves them as they were", () => {
    const store = memory();
    writeState({ harbour: "lender", statement: "added", reason: "Bank visited", empty: true }, store);
    expect(readState(store)).toEqual({ harbour: "lender", statement: "added", reason: "Bank visited", empty: true });
    writeState({ harbour: "lender", statement: "added", reason: "Bank visited" }, store);
    expect(readState(store)).toEqual({ harbour: "lender", statement: "added", reason: "Bank visited" });
  });

  it("only accepts true", () => {
    const store = memory();
    store.setItem("wealth-concept-story", JSON.stringify({ harbour: "open", statement: "none", empty: "yes" }));
    expect(readState(store)).toEqual({ harbour: "open", statement: "none" });
  });

  it("changes no figure", () => {
    expect(summarise({ harbour: "lender", statement: "none", empty: true }).netWorth).toBe(
      summarise({ harbour: "lender", statement: "none" }).netWorth,
    );
  });
});
