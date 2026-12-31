import { describe, expect, it } from "vitest";
import { shouldConfirmOpen } from "../src/logic/threshold";

describe("shouldConfirmOpen", () => {
  it("does not confirm at or below the default threshold of 20", () => {
    expect(shouldConfirmOpen(0, 20)).toBe(false);
    expect(shouldConfirmOpen(1, 20)).toBe(false);
    expect(shouldConfirmOpen(20, 20)).toBe(false);
  });

  it("confirms when the count exceeds the threshold", () => {
    expect(shouldConfirmOpen(21, 20)).toBe(true);
    expect(shouldConfirmOpen(100, 20)).toBe(true);
  });

  it("treats a threshold of 0 as confirm for every non-empty open", () => {
    expect(shouldConfirmOpen(1, 0)).toBe(true);
    expect(shouldConfirmOpen(0, 0)).toBe(false);
  });
});
