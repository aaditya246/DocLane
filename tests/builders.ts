import type { Order } from "@/domain/types";

export function anOrder(overrides: Partial<Order> = {}): Order {
  return {
    reference: "PT-1",
    customerName: "Test Customer",
    email: "test@example.com",
    service: "POLICE_CERT",
    receivedOn: "2027-01-04",
    stage: "RECEIVED",
    stageSince: "2027-01-04",
    neededBy: null,
    heldFrom: null,
    holdReason: null,
    ...overrides,
  };
}
