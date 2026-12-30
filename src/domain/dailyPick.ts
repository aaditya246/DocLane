import { dueDate } from "./deadlines";
import { PATH, type Order, type PathStage } from "./types";
import { workingDaysBetween } from "./workingDays";

export type RankedOrder<T extends Order = Order> = {
  order: T;
  /** The earlier of our due date and the date the customer needs it. */
  deadline: string;
  deadlineIsCustomers: boolean;
  /** Negative once the deadline has passed. */
  workingDaysLeft: number;
  stepsLeft: number;
  /** Working days left minus steps left. Below zero, one step a day is no longer enough. */
  daysToSpare: number;
};

export function rank<T extends Order>(order: T, today: string): RankedOrder<T> {
  const due = dueDate(order);
  const deadlineIsCustomers = order.neededBy !== null && order.neededBy < due;
  const deadline = deadlineIsCustomers ? order.neededBy! : due;

  // A held order still has every step after the stage it left ahead of it.
  const position = (order.stage === "ON_HOLD" ? order.heldFrom : order.stage) as PathStage;
  const stepsLeft = PATH.length - 1 - PATH.indexOf(position);
  const workingDaysLeft = workingDaysBetween(today, deadline);

  return {
    order,
    deadline,
    deadlineIsCustomers,
    workingDaysLeft,
    stepsLeft,
    daysToSpare: workingDaysLeft - stepsLeft,
  };
}

/** Open orders, the one with least time to spare first. Ties go to the earlier deadline. */
export function rankOpenOrders<T extends Order>(orders: T[], today: string): RankedOrder<T>[] {
  return orders
    .filter((order) => order.stage !== "DELIVERED")
    .map((order) => rank(order, today))
    .sort(
      (a, b) =>
        a.daysToSpare - b.daysToSpare ||
        a.deadline.localeCompare(b.deadline) ||
        a.order.receivedOn.localeCompare(b.order.receivedOn) ||
        a.order.reference.localeCompare(b.order.reference),
    );
}

export function suggestedAction(order: Order): string {
  switch (order.stage) {
    case "RECEIVED":
      return "Check the documents";
    case "DOCS_CHECKED":
      return "Submit the application";
    case "SUBMITTED":
      return "Chase the issuing authority";
    case "ISSUED":
      return "Send it to the customer";
    case "ON_HOLD":
      return order.holdReason
        ? `Clear the hold: ${order.holdReason}`
        : "Find out why it's on hold (no reason recorded)";
    case "DELIVERED":
      return "Nothing to do";
  }
}
