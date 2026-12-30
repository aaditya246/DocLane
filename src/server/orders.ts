import { customerView, type CustomerView } from "@/domain/customerView";
import { applyMove, type Move } from "@/domain/moves";
import type { Order, Stage } from "@/domain/types";
import { now, today } from "./clock";
import { db } from "./db";

export function listOrders(): Promise<Order[]> {
  return db.order.findMany({ orderBy: { reference: "asc" } });
}

export function getOrderWithHistory(reference: string) {
  return db.order.findUnique({
    where: { reference },
    include: { history: { orderBy: { id: "desc" } } },
  });
}

export type MoveRequest = {
  reference: string;
  move: Move;
  /** The stage the person was looking at. If the order has moved since, we refuse. */
  expectedStage: Stage;
  changedBy: string;
};

export type MoveOutcome =
  | { ok: true; stage: Stage }
  | { ok: false; code: "NOT_FOUND" | "STALE" | "NOT_ALLOWED"; error: string };

const CHANGE_TYPES = { advance: "ADVANCED", hold: "HELD", release: "RELEASED" } as const;

export async function moveOrder(request: MoveRequest): Promise<MoveOutcome> {
  const { reference, move, expectedStage, changedBy } = request;

  // One transaction, so an order can never move without a history row, or the reverse.
  return db.$transaction(async (tx): Promise<MoveOutcome> => {
    const order = await tx.order.findUnique({ where: { reference } });
    if (!order) return { ok: false, code: "NOT_FOUND", error: "No order has that reference." };
    if (order.stage !== expectedStage) return stale();

    const result = applyMove(order, move);
    if (!result.ok) return { ok: false, code: "NOT_ALLOWED", error: result.error };

    // Matching on the stage again means two people clicking at once can't both succeed.
    const { count } = await tx.order.updateMany({
      where: { reference, stage: order.stage },
      data: {
        stage: result.stage,
        heldFrom: result.heldFrom,
        holdReason: result.holdReason,
        stageSince: today(),
      },
    });
    if (count === 0) return stale();

    await tx.orderChange.create({
      data: {
        orderReference: reference,
        type: CHANGE_TYPES[move.action],
        fromStage: order.stage,
        toStage: result.stage,
        reason: result.holdReason,
        changedBy,
        changedAt: now(),
      },
    });
    return { ok: true, stage: result.stage };
  });
}

function stale(): MoveOutcome {
  return {
    ok: false,
    code: "STALE",
    error: "Someone else has just changed this order. Refresh the page and check it again.",
  };
}

/** Null for a wrong reference and for a wrong email, so nobody can test which orders exist. */
export async function trackOrder(reference: string, email: string): Promise<CustomerView | null> {
  const order = await db.order.findFirst({ where: { reference, email } });
  return order && customerView(order, today());
}
