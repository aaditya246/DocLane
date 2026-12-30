import { describe, expect, it } from "vitest";
import { dueDate, healthOf } from "@/domain/deadlines";
import { workingDaysBetween } from "@/domain/workingDays";
import { anOrder } from "./builders";

const MONDAY = "2027-01-11";

describe("dueDate", () => {
  it("counts day 1 as the first working day after receipt, not the day of receipt", () => {
    // Tue 5 Jan: Wed is day 1, Thu day 2, Fri day 3.
    expect(dueDate({ service: "FINGERPRINT", receivedOn: "2027-01-05" })).toBe("2027-01-08");
  });

  it("skips weekends", () => {
    // Fri 8 Jan: Mon is day 1.
    expect(dueDate({ service: "FINGERPRINT", receivedOn: "2027-01-08" })).toBe("2027-01-13");
  });

  it("starts on Monday for an order received at the weekend", () => {
    // Sat 2 Jan and Sun 3 Jan both have Mon 4 Jan as day 1.
    expect(dueDate({ service: "POLICE_CERT", receivedOn: "2027-01-02" })).toBe("2027-01-15");
    expect(dueDate({ service: "POLICE_CERT", receivedOn: "2027-01-03" })).toBe("2027-01-15");
  });

  it("ignores public holidays, so 25 December and 1 January count", () => {
    expect(dueDate({ service: "POLICE_CERT", receivedOn: "2026-12-24" })).toBe("2027-01-07");
  });
});

describe("healthOf", () => {
  // Fingerprinting takes 3 working days, so these dates give each due date we need.
  const receivedFor = {
    "2027-01-08": "2027-01-05",
    "2027-01-11": "2027-01-06",
    "2027-01-13": "2027-01-08",
    "2027-01-14": "2027-01-11",
  };
  const dueOn = (due: keyof typeof receivedFor) =>
    anOrder({ service: "FINGERPRINT", receivedOn: receivedFor[due] });

  it("is late only once the due date has passed", () => {
    expect(healthOf(dueOn("2027-01-08"), MONDAY)).toBe("LATE");
    expect(healthOf(dueOn("2027-01-11"), MONDAY)).toBe("AT_RISK");
  });

  it("is at risk up to 2 working days ahead, and no further", () => {
    expect(healthOf(dueOn("2027-01-13"), MONDAY)).toBe("AT_RISK");
    expect(healthOf(dueOn("2027-01-14"), MONDAY)).toBe("ON_TRACK");
  });

  it("looks past the weekend when counting those 2 days", () => {
    // From Fri 8 Jan, 2 working days ahead is Tue 12 Jan.
    expect(healthOf(dueOn("2027-01-11"), "2027-01-08")).toBe("AT_RISK");
    expect(healthOf(dueOn("2027-01-13"), "2027-01-08")).toBe("ON_TRACK");
  });

  it("never marks a delivered order late", () => {
    expect(healthOf({ ...dueOn("2027-01-08"), stage: "DELIVERED" }, MONDAY)).toBe("DELIVERED");
  });

  it("keeps the clock running while an order is on hold", () => {
    const held = { ...dueOn("2027-01-08"), stage: "ON_HOLD" as const };
    expect(healthOf(held, MONDAY)).toBe("LATE");
  });
});

describe("workingDaysBetween", () => {
  it("counts forwards and backwards across a weekend", () => {
    expect(workingDaysBetween("2027-01-08", "2027-01-11")).toBe(1);
    expect(workingDaysBetween("2027-01-11", "2027-01-08")).toBe(-1);
    expect(workingDaysBetween("2027-01-11", "2027-01-11")).toBe(0);
  });
});
