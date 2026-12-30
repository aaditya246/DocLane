import { AT_RISK_WORKING_DAYS, TARGET_WORKING_DAYS } from "../config";
import type { Order } from "./types";
import { addWorkingDays } from "./workingDays";

export type Health = "LATE" | "AT_RISK" | "ON_TRACK" | "DELIVERED";

export const HEALTH_LABELS: Record<Health, string> = {
  LATE: "Late",
  AT_RISK: "At risk",
  ON_TRACK: "On track",
  DELIVERED: "Delivered",
};

/** Our promise to the customer. A hold does not move it (see the README for why). */
export function dueDate(order: Pick<Order, "service" | "receivedOn">): string {
  return addWorkingDays(order.receivedOn, TARGET_WORKING_DAYS[order.service]);
}

export function healthOf(
  order: Pick<Order, "service" | "receivedOn" | "stage">,
  today: string,
): Health {
  if (order.stage === "DELIVERED") return "DELIVERED";
  const due = dueDate(order);
  if (due < today) return "LATE";
  if (due <= addWorkingDays(today, AT_RISK_WORKING_DAYS)) return "AT_RISK";
  return "ON_TRACK";
}
