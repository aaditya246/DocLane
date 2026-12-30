
import { describe, expect, it } from "vitest";
import { generateCustomerUpdate } from "@/domain/customerUpdate";

const order = {
  reference: "PT-1004",
  customerName: "Lucas Pereira",
  stage: "RECEIVED",
};

describe("Customer status update", () => {
  it("includes the customer name and order reference", () => {
    const message = generateCustomerUpdate(order);

    expect(message).toContain("Hi Lucas,");
    expect(message).toContain("PT-1004");
  });

  it.each([
    ["RECEIVED", "Received"],
    ["DOCUMENTS_CHECKED", "Documents checked"],
    ["SUBMITTED", "Submitted"],
    ["ISSUED", "Issued"],
    ["DELIVERED", "Delivered"],
    ["ON_HOLD", "On hold"],
  ])("generates a message for %s", (stage, label) => {
    const message = generateCustomerUpdate({
      ...order,
      stage,
    });

    expect(message).toContain(`Current status: ${label}`);
  });

  it("handles unknown stages safely", () => {
    const message = generateCustomerUpdate({
      ...order,
      stage: "UNKNOWN",
    });

    expect(message).toContain(
      "Current status: Processing"
    );
  });

  it("does not expose internal information", () => {
    const internalOrder = {
      ...order,
      stage: "ON_HOLD",
      holdReason: "Internal verification failure",
      operatorName: "Admin User",
      customerEmail: "lucas@example.com",
      auditHistory: ["Internal review note"],
    };

    const message = generateCustomerUpdate(internalOrder);

    expect(message).not.toContain(
      internalOrder.holdReason
    );
    expect(message).not.toContain(
      internalOrder.operatorName
    );
    expect(message).not.toContain(
      internalOrder.customerEmail
    );
    expect(message).not.toContain(
      internalOrder.auditHistory[0]
    );
  });

  it("handles missing customer names", () => {
    const message = generateCustomerUpdate({
      ...order,
      customerName: "",
    });

    expect(message).toContain("Hi Customer,");
  });
});
