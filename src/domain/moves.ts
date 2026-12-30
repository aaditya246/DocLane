import { PATH, STAGE_LABELS, type Order, type Stage } from "./types";

export type Move =
  | { action: "advance" }
  | { action: "hold"; reason: string }
  | { action: "release" };

export type MoveResult =
  | { ok: true; stage: Stage; heldFrom: Stage | null; holdReason: string | null }
  | { ok: false; error: string };

type Position = Pick<Order, "stage" | "heldFrom">;

export function nextStage(stage: Stage): Stage | null {
  if (stage === "ON_HOLD") return null;
  return PATH[PATH.indexOf(stage) + 1] ?? null;
}

/**
 * Every rule about how an order may move. The API and the buttons both rely on this.
 * A caller names an action, never a target stage, so skipping a stage can't even be asked for.
 */
export function applyMove(order: Position, move: Move): MoveResult {
  switch (move.action) {
    case "advance": {
      if (order.stage === "ON_HOLD") return refuse("Take this order off hold before moving it on.");
      const next = nextStage(order.stage);
      if (!next) return refuse("This order is already delivered.");
      return { ok: true, stage: next, heldFrom: null, holdReason: null };
    }
    case "hold": {
      if (order.stage === "ON_HOLD") return refuse("This order is already on hold.");
      if (order.stage === "DELIVERED") return refuse("A delivered order can't go on hold.");
      const reason = move.reason.trim();
      if (!reason) return refuse("Give a reason for the hold.");
      return { ok: true, stage: "ON_HOLD", heldFrom: order.stage, holdReason: reason };
    }
    case "release": {
      if (order.stage !== "ON_HOLD") {
        return refuse(`This order isn't on hold. It is at "${STAGE_LABELS[order.stage]}".`);
      }
      if (!order.heldFrom) return refuse("We don't know which stage this order was held from.");
      return { ok: true, stage: order.heldFrom, heldFrom: null, holdReason: null };
    }
  }
}

function refuse(error: string): MoveResult {
  return { ok: false, error };
}
