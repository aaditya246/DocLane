
type CustomerUpdateOrder = {
  reference: string;
  customerName: string;
  stage: string;
};

export function generateCustomerUpdate(
  order: CustomerUpdateOrder
): string {
  const firstName =
    order.customerName.trim().split(/\s+/)[0] || "Customer";

  const stage = order.stage
    .trim()
    .toUpperCase()
    .replace(/[\s-]+/g, "_");

  let status: string;
  let description: string;

  switch (stage) {
    case "RECEIVED":
      status = "Received";
      description =
        "We have received your order and will review your documents.";
      break;

    case "DOCUMENTS_CHECKED":
      status = "Documents checked";
      description =
        "Your documents have been reviewed. We are preparing your application for submission.";
      break;

    case "SUBMITTED":
      status = "Submitted";
      description =
        "Your application has been submitted to the relevant authority for processing.";
      break;

    case "ISSUED":
      status = "Issued";
      description =
        "Your document has been issued and is awaiting delivery.";
      break;

    case "DELIVERED":
      status = "Delivered";
      description =
        "Your document has been delivered. Thank you for choosing PaperTrail.";
      break;

    case "ON_HOLD":
    case "HOLD":
    case "HELD":
      status = "On hold";
      description =
        "Your order is temporarily paused while we resolve an issue with your application.";
      break;

    default:
      status = "Processing";
      description =
        "Your order is currently being processed.";
  }

  return [
    `Hi ${firstName},`,
    "",
    `Here is an update on your PaperTrail order (${order.reference}).`,
    "",
    `Current status: ${status}`,
    description,
    "",
    "Thank you for your patience.",
    "",
    "Regards,",
    "PaperTrail Team",
  ].join("\n");
}
