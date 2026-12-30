import { expect, it } from "vitest";
import { rank, rankOpenOrders } from "@/domain/dailyPick";
import { parseOrders } from "@/server/importOrders";
import sample from "../prisma/orders.json";
import { anOrder } from "./builders";

const TODAY = "2027-01-11";
const references = (orders: ReturnType<typeof rankOpenOrders>) =>
  orders.map(({ order }) => order.reference);

it("puts an order with more steps left ahead of one due sooner but nearly done", () => {
  const nearlyDone = anOrder({ reference: "ISSUED", stage: "ISSUED", neededBy: "2027-01-12" });
  const barelyStarted = anOrder({ reference: "NEW", stage: "RECEIVED", neededBy: "2027-01-13" });
  expect(references(rankOpenOrders([nearlyDone, barelyStarted], TODAY))).toEqual(["NEW", "ISSUED"]);
});

it("uses the customer's date when it is sooner than ours, and ours when it isn't", () => {
  // Our due date for this order is 18 Jan.
  expect(rank(anOrder({ neededBy: "2027-01-13" }), TODAY).deadline).toBe("2027-01-13");
  expect(rank(anOrder({ neededBy: "2027-01-29" }), TODAY).deadline).toBe("2027-01-18");
});

it("counts the steps left for a held order from the stage it left", () => {
  const held = anOrder({ stage: "ON_HOLD", heldFrom: "DOCS_CHECKED", holdReason: "Fee unpaid" });
  expect(rank(held, TODAY).stepsLeft).toBe(3);
});

it("ranks the sample data as the README says, leaving out the delivered order", () => {
  expect(references(rankOpenOrders(parseOrders(sample), TODAY))).toEqual([
    "PT-1009", "PT-1001", "PT-1012", "PT-1002", "PT-1003", "PT-1007",
    "PT-1008", "PT-1010", "PT-1011", "PT-1004", "PT-1006",
  ]);
});
