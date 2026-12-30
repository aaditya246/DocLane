import { HEALTH_LABELS, type Health } from "@/domain/deadlines";
import { STAGE_LABELS, type Order } from "@/domain/types";

export function HealthBadge({ health }: { health: Health }) {
  return <span className={`badge ${health.toLowerCase()}`}>{HEALTH_LABELS[health]}</span>;
}

export function StageText({ order }: { order: Pick<Order, "stage" | "heldFrom"> }) {
  return (
    <>
      {STAGE_LABELS[order.stage]}
      {order.heldFrom && <span className="muted"> (from {STAGE_LABELS[order.heldFrom]})</span>}
    </>
  );
}

export function Warnings({ warnings }: { warnings: string[] }) {
  if (warnings.length === 0) return null;
  return (
    <ul className="warnings">
      {warnings.map((warning) => (
        <li key={warning}>{warning}</li>
      ))}
    </ul>
  );
}
