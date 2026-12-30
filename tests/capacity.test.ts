
import { describe, expect, it } from "vitest";
import { parseCapacity } from "../src/domain/capacity";
import { DAILY_PICK_SIZE } from "../src/config";

describe("Custom daily work capacity", () => {
  it("keeps the default daily capacity at 10", () => {
    expect(DAILY_PICK_SIZE).toBe(10);
  });

  it("returns the default capacity when no value is provided", () => {
    expect(parseCapacity(undefined)).toBe(DAILY_PICK_SIZE);
  });

  it.each(["1", "5", "10", "20", "40", "100"])(
    "accepts valid capacity %s",
    (value) => {
      expect(parseCapacity(value)).toBe(Number(value));
    }
  );

  it.each([
    "0",
    "-1",
    "-5",
    "101",
    "1000",
    "2.5",
    "abc",
    "",
    " ",
    "NaN",
    "Infinity",
    "5abc",
    "1e2",
  ])(
    "returns default capacity for invalid input '%s'",
    (value) => {
      expect(parseCapacity(value)).toBe(DAILY_PICK_SIZE);
    }
  );

  it("rejects multiple capacity values", () => {
    expect(parseCapacity(["5", "10"])).toBe(
      DAILY_PICK_SIZE
    );
  });

  it("rejects an empty array", () => {
    expect(parseCapacity([])).toBe(DAILY_PICK_SIZE);
  });

  it("accepts the minimum allowed capacity", () => {
    expect(parseCapacity("1")).toBe(1);
  });

  it("accepts the maximum allowed capacity", () => {
    expect(parseCapacity("100")).toBe(100);
  });
});
