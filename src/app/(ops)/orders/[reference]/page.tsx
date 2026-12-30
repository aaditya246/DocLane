
import { notFound } from "next/navigation";
import { MoveForm } from "@/components/MoveForm";
import { HealthBadge, StageText, Warnings } from "@/components/OrderBits";
import { dueDate, healthOf } from "@/domain/deadlines";
import { SERVICE_LABELS, STAGE_LABELS } from "@/domain/types";
import { warningsFor } from "@/domain/warnings";
import { formatDate, formatDateTime } from "@/format";
import { today } from "@/server/clock";
import { getOrderWithHistory, listOrders } from "@/server/orders";
import CopyStatusButton from "@/components/CopyStatusButton";
import { generateCustomerUpdate } from "@/domain/customerUpdate";

type Props = { params: Promise<{ reference: string }> };

export default async function OrderPage({ params }: Props) {
  const { reference } = await params;
  const order = await getOrderWithHistory(reference);

  if (!order) notFound();

  return (
    <>
      <h1>
        {order.reference}{" "}
        <HealthBadge health={healthOf(order, today())} />
      </h1>

      <Warnings warnings={warningsFor(order, await listOrders())} />

      <dl>
        <dt>Customer</dt>
        <dd>
          {order.customerName}, {order.email}
        </dd>

        <dt>Service</dt>
        <dd>{SERVICE_LABELS[order.service]}</dd>

        <dt>Stage</dt>
        <dd>
          <StageText order={order} />, since{" "}
          {formatDate(order.stageSince)}
        </dd>

        {order.stage === "ON_HOLD" && (
          <>
            <dt>Hold reason</dt>
            <dd>{order.holdReason ?? "Not recorded"}</dd>
          </>
        )}

        <dt>Received</dt>
        <dd>{formatDate(order.receivedOn)}</dd>

        <dt>Due</dt>
        <dd>{formatDate(dueDate(order))}</dd>

        <dt>Customer needs it by</dt>
        <dd>
          {order.neededBy
            ? formatDate(order.neededBy)
            : "Not given"}
        </dd>
      </dl>

      {/* Existing order movement functionality */}

      <h2>Move this order</h2>

      <MoveForm
        reference={order.reference}
        stage={order.stage}
        heldFrom={order.heldFrom}
      />

      {/* New customer status update feature */}


      <CopyStatusButton
        key={`${order.reference}-${order.stage}`}
        email={order.email}
        reference={order.reference}
        message={generateCustomerUpdate({
          reference: order.reference,
          customerName: order.customerName,
          stage: order.stage,
        })}
      />


      {/* Existing order history */}

      <h2>History</h2>

      {order.history.length === 0 ? (
        <p>
          No changes in this app yet. Anything earlier
          was in the spreadsheet.
        </p>
      ) : (
        <ul className="history">
          {order.history.map((change) => (
            <li key={change.id}>
              <strong>
                {STAGE_LABELS[change.fromStage]} →{" "}
                {STAGE_LABELS[change.toStage]}
              </strong>{" "}
              by {change.changedBy}

              {change.reason && (
                <div>Reason: {change.reason}</div>
              )}

              <div className="muted">
                {formatDateTime(change.changedAt)}
              </div>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
