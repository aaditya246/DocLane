"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { nextStage, type Move } from "@/domain/moves";
import { STAGE_LABELS, type Stage } from "@/domain/types";
import { postJson } from "./postJson";

const NAME_KEY = "papertrail.name";

type Props = { reference: string; stage: Stage; heldFrom: Stage | null };

export function MoveForm({ reference, stage, heldFrom }: Props) {
  const router = useRouter();
  const [name, setName] = useState("");
  const [reason, setReason] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  // Remember the name on this computer, so people don't retype it for every order.
  useEffect(() => setName(localStorage.getItem(NAME_KEY) ?? ""), []);

  async function send(move: Move) {
    setBusy(true);
    setError(null);
    localStorage.setItem(NAME_KEY, name);
    const result = await postJson(`/api/orders/${reference}/moves`, {
      ...move,
      expectedStage: stage,
      changedBy: name,
    });
    setBusy(false);
    if (!result.ok) return setError(result.error);
    setReason("");
    router.refresh();
  }

  if (stage === "DELIVERED") return <p>This order is delivered, so it can&apos;t be moved.</p>;

  const next = nextStage(stage);
  return (
    <div className="move">
      <label>
        Your name
        <input value={name} onChange={(event) => setName(event.target.value)} />
      </label>
      {next && (
        <button disabled={busy} onClick={() => send({ action: "advance" })}>
          Move to {STAGE_LABELS[next]}
        </button>
      )}
      {stage === "ON_HOLD" ? (
        <button disabled={busy} onClick={() => send({ action: "release" })}>
          Take off hold{heldFrom && ` (back to ${STAGE_LABELS[heldFrom]})`}
        </button>
      ) : (
        <>
          <label>
            Reason for hold
            <input value={reason} onChange={(event) => setReason(event.target.value)} />
          </label>
          <button disabled={busy} onClick={() => send({ action: "hold", reason })}>
            Put on hold
          </button>
        </>
      )}
      {error && <p role="alert">{error}</p>}
    </div>
  );
}
