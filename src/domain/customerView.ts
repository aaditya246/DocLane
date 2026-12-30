import { formatDate } from "../format";
import { dueDate } from "./deadlines";
import { PATH, SERVICE_LABELS, type Order, type PathStage } from "./types";

/**
 * Everything a customer may see, and nothing else. It is built field by field, so a new
 * column on Order stays private until someone adds it here on purpose.
 */
export type CustomerView = {
  reference: string;
  service: string;
  headline: string;
  detail: string;
  timing: string;
  steps: { label: string; state: "done" | "current" | "to do" }[];
};

const STEP_LABELS: Record<PathStage, string> = {
  RECEIVED: "Order received",
  DOCS_CHECKED: "Documents checked",
  SUBMITTED: "Application submitted",
  ISSUED: "Document ready",
  DELIVERED: "Delivered",
};

const MESSAGES: Record<PathStage, { headline: string; detail: string }> = {
  RECEIVED: {
    headline: "We have your order",
    detail: "Next, we'll check your documents.",
  },
  DOCS_CHECKED: {
    headline: "We've checked your documents",
    detail: "Next, we'll submit your application.",
  },
  SUBMITTED: {
    headline: "We've submitted your application",
    detail: "It's being processed. We'll send your document on once it's ready.",
  },
  ISSUED: {
    headline: "Your document is ready",
    detail: "Next, we'll send it to you.",
  },
  DELIVERED: {
    headline: "Your order has been delivered",
    detail: "There's nothing more you need to do.",
  },
};

export function customerView(order: Order, today: string): CustomerView {
  const onHold = order.stage === "ON_HOLD";
  const position = (onHold ? order.heldFrom : order.stage) as PathStage;
  const current = PATH.indexOf(position);

  // The hold reason is a note between staff, so customers are told to ask instead.
  const message = onHold
    ? {
        headline: "Your order is paused",
        detail:
          "Something needs sorting out before we can carry on. If we haven't already been in " +
          `touch about it, please contact us and quote ${order.reference}.`,
      }
    : MESSAGES[position];

  return {
    reference: order.reference,
    service: SERVICE_LABELS[order.service],
    ...message,
    timing: timingFor(order, today),
    steps: PATH.map((stage, index) => ({
      label: STEP_LABELS[stage],
      state:
        index < current || order.stage === "DELIVERED"
          ? "done"
          : index === current
            ? "current"
            : "to do",
    })),
  };
}

function timingFor(order: Order, today: string): string {
  const due = dueDate(order);
  if (order.stage === "DELIVERED") return `Delivered on ${formatDate(order.stageSince)}.`;
  if (due < today) {
    return `We aimed to deliver this by ${formatDate(due)}. It's late, and we're sorry.`;
  }
  if (order.stage === "ON_HOLD") {
    return `We were aiming for ${formatDate(due)}. The pause may change that.`;
  }
  return `We aim to deliver it by ${formatDate(due)}.`;
}
