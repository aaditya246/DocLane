import { beforeEach, describe, expect, it } from "vitest";
import { POST as postMove } from "@/app/api/orders/[reference]/moves/route";
import { POST as postTrack } from "@/app/api/track/route";
import type { Order } from "@/domain/types";
import { today } from "@/server/clock";
import { db } from "@/server/db";
import { parseOrders } from "@/server/importOrders";
import sample from "../prisma/orders.json";
import { anOrder } from "./builders";

// These call the real API handlers against a real database, as someone skipping the UI would.

const jsonRequest = (body: unknown) =>
  new Request("http://test", { method: "POST", body: JSON.stringify(body) });

const move = (body: object, reference = "PT-1") =>
  postMove(jsonRequest({ changedBy: "Ravi", ...body }), { params: Promise.resolve({ reference }) });

const track = (reference: string, email: string) => postTrack(jsonRequest({ reference, email }));

const save = (overrides: Partial<Order> = {}) => db.order.create({ data: anOrder(overrides) });
const saved = () => db.order.findUniqueOrThrow({ where: { reference: "PT-1" } });
const history = () => db.orderChange.findMany({ orderBy: { id: "asc" } });

beforeEach(async () => {
  await db.order.deleteMany();
});

describe("moving an order", () => {
  it("goes through all five stages one step at a time, then stops", async () => {
    await save();
    for (const stage of ["RECEIVED", "DOCS_CHECKED", "SUBMITTED", "ISSUED"]) {
      expect((await move({ action: "advance", expectedStage: stage })).status).toBe(200);
    }
    expect((await saved()).stage).toBe("DELIVERED");
    expect((await move({ action: "advance", expectedStage: "DELIVERED" })).status).toBe(422);
    expect(await history()).toHaveLength(4);
  });

  it("returns a held order to the stage it left, and records who did what and why", async () => {
    await save({ stage: "SUBMITTED" });
    await move({ action: "hold", reason: " Fee unpaid ", expectedStage: "SUBMITTED" });
    expect(await saved()).toMatchObject({
      stage: "ON_HOLD",
      heldFrom: "SUBMITTED",
      holdReason: "Fee unpaid",
      stageSince: today(),
    });

    await move({ action: "release", expectedStage: "ON_HOLD", changedBy: "Meera" });
    expect(await saved()).toMatchObject({ stage: "SUBMITTED", heldFrom: null, holdReason: null });
    expect(await history()).toMatchObject([
      { fromStage: "SUBMITTED", toStage: "ON_HOLD", reason: "Fee unpaid", changedBy: "Ravi" },
      { fromStage: "ON_HOLD", toStage: "SUBMITTED", changedBy: "Meera" },
    ]);
  });

  const held = { stage: "ON_HOLD", heldFrom: "RECEIVED", holdReason: "Bad scan" } as const;
  it.each([
    ["advance an order on hold", held, { action: "advance" }, 422, "off hold"],
    ["hold an order twice", held, { action: "hold", reason: "Again" }, 422, "already on hold"],
    ["hold a delivered order", { stage: "DELIVERED" }, { action: "hold", reason: "Oops" }, 422, "delivered"],
    ["release an order that isn't held", {}, { action: "release" }, 422, "isn't on hold"],
    ["hold without a reason", {}, { action: "hold" }, 400, "reason"],
    ["hold with a blank reason", {}, { action: "hold", reason: "   " }, 400, "reason"],
    ["make a change without a name", {}, { action: "advance", changedBy: " " }, 400, "name"],
    ["use an unknown action", {}, { action: "deliver" }, 400, "advance, hold or release"],
  ] as const)("refuses to %s, and changes nothing", async (_, order, body, status, message) => {
    const before = await save(order);
    const response = await move({ expectedStage: before.stage, ...body });
    expect(response.status).toBe(status);
    expect((await response.json()).error).toContain(message);
    expect(await saved()).toEqual(before);
    expect(await history()).toHaveLength(0);
  });

  it("moves an order once when two people click at the same moment", async () => {
    await save();
    const click = () => move({ action: "advance", expectedStage: "RECEIVED" });
    const statuses = (await Promise.all([click(), click()])).map((response) => response.status);
    expect(statuses.sort()).toEqual([200, 409]);
    expect((await saved()).stage).toBe("DOCS_CHECKED");
    expect(await history()).toHaveLength(1);
  });

  it("answers 404 for an unknown order", async () => {
    expect((await move({ action: "advance", expectedStage: "RECEIVED" }, "PT-9")).status).toBe(404);
  });
});

describe("customer status page", () => {
  beforeEach(async () => {
    await db.order.createMany({ data: parseOrders(sample) });
  });

  it("finds an order whatever the capitals and spaces, in the form or the imported data", async () => {
    // PT-1003 was imported as "Mei.Tanaka@Example.com " with a trailing space.
    expect((await track(" pt-1003 ", "MEI.tanaka@example.com")).status).toBe(200);
  });

  it("gives the same answer for a wrong email as for an order that doesn't exist", async () => {
    const wrongEmail = await track("PT-1001", "someone@example.com");
    const noSuchOrder = await track("PT-9999", "asha.menon@example.com");
    expect(wrongEmail.status).toBe(404);
    expect(noSuchOrder.status).toBe(404);
    expect(await wrongEmail.json()).toEqual(await noSuchOrder.json());
  });

  it("never sends the hold reason, or any field we didn't choose to show", async () => {
    const view = await (await track("PT-1004", "lucas.pereira@example.com")).json();
    expect(JSON.stringify(view)).not.toContain("Passport scan unreadable");
    expect(Object.keys(view).sort()).toEqual([
      "detail", "headline", "reference", "service", "steps", "timing",
    ]);
  });
});
