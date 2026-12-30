import { z } from "zod";
import { PATH, SERVICES, STAGES, type Order } from "@/domain/types";

const text = z.string().trim().min(1);

/** Emails and references are typed by people, so compare them in one tidy form. */
export const emailInput = text.toLowerCase();
export const referenceInput = text.toUpperCase();

const importedOrder = z
  .object({
    reference: referenceInput,
    customerName: text,
    email: emailInput,
    service: z.enum(SERVICES),
    receivedOn: z.iso.date(),
    stage: z.enum(STAGES),
    stageSince: z.iso.date(),
    neededBy: z.iso.date().nullable(),
    heldFrom: z.enum(PATH).exclude(["DELIVERED"]).nullable(),
    holdReason: text.nullable(),
  })
  .refine((order) => (order.stage === "ON_HOLD") === (order.heldFrom !== null), {
    message: "heldFrom must be set for orders on hold, and only for them",
    path: ["heldFrom"],
  });

/**
 * Checks and tidies the spreadsheet export. Formatting is fixed here. Missing facts, such as
 * a blank hold reason, are kept blank because we can't know the answer.
 */
export function parseOrders(json: unknown): Order[] {
  return z.array(importedOrder).parse(json);
}
