import { describe, expect, it } from "vitest";
import { nextDelay, oldestRetainedLedger } from "../indexer/indexer.js";

describe("oldestRetainedLedger", () => {
  it("reads the oldest ledger from the RPC retention error", () => {
    const err = {
      code: -32600,
      message: "startLedger must be within the ledger range: 5525444 - 5646403",
    };
    expect(oldestRetainedLedger(err)).toBe(5525444);
  });

  it("returns null for other errors", () => {
    expect(oldestRetainedLedger(new Error("socket hang up"))).toBeNull();
    expect(oldestRetainedLedger({ code: -32600, message: "invalid filter" })).toBeNull();
    expect(oldestRetainedLedger("boom")).toBeNull();
    expect(oldestRetainedLedger(null)).toBeNull();
  });
});

describe("nextDelay", () => {
  it("polls at the normal interval when nothing is failing", () => {
    expect(nextDelay(5000, 0)).toBe(5000);
  });

  it("doubles the wait with each failure in a row", () => {
    expect(nextDelay(5000, 1)).toBe(10_000);
    expect(nextDelay(5000, 2)).toBe(20_000);
    expect(nextDelay(5000, 3)).toBe(40_000);
  });

  it("never waits longer than a minute", () => {
    expect(nextDelay(5000, 4)).toBe(60_000);
    expect(nextDelay(5000, 50)).toBe(60_000);
  });

  it("keeps a poll interval longer than a minute as it is", () => {
    expect(nextDelay(120_000, 3)).toBe(120_000);
  });
});
