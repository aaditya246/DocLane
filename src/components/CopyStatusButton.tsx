
"use client";

import { useState } from "react";

type Props = {
    message: string;
    email: string;
    reference: string;
};

export default function CopyStatusButton({
    message,
    email,
    reference,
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

    const subject = `DocLane Order Update - ${reference}`;

    const emailLink = `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(email)}&su=${encodeURIComponent(subject)}&body=${encodeURIComponent(message)}`;

    return (
        <section className="customer-update">
            <h2>Customer status update</h2>

            <p className="customer-update-description">
                Copy or email this ready-to-send message to update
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

                <a
                    href={emailLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="send-email-button"
                >
                    Send via Gmail
                </a>

                <span role="status">
                    {status === "copied" &&
                        "Message copied to clipboard."}

                    {status === "error" &&
                        "Unable to copy. Please copy manually."}
                </span>
            </div>
        </section>
    );
}
