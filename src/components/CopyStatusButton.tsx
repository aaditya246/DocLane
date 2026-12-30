
"use client";

import { useState } from "react";

type Props = {
  message: string;
};

export default function CopyStatusButton({
  message,
}: Props) {
  const [status, setStatus] = useState<
    "idle" | "copied" | "error"
  >("idle");

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(message);
      setStatus("copied");
    } catch {
      setStatus("error");
    }
  }

  return (
    <section className="customer-update">
      <h2>Customer status update</h2>

      <p className="customer-update-description">
        Copy this ready-to-send message to update
        the customer about their order.
      </p>

      <textarea
        className="customer-update-message"
        value={message}
        aria-label="Customer status message"
        rows={12}
        readOnly
      />

      <div className="customer-update-actions">
        <button
          type="button"
          className="copy-status-button"
          onClick={handleCopy}
        >
          {status === "copied"
            ? "✓ Copied!"
            : "Copy customer update"}
        </button>

        <span role="status">
          {status === "copied" &&
            "Message copied to clipboard."}

          {status === "error" &&
            "Unable to copy. Please select and copy the message manually."}
        </span>
      </div>
    </section>
  );
}
