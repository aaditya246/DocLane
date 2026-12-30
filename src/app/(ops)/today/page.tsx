
import Link from "next/link";
import { HealthBadge, StageText } from "@/components/OrderBits";
import { DAILY_PICK_SIZE } from "@/config";
import { parseCapacity } from "@/domain/capacity";
import {
  rankOpenOrders,
  suggestedAction,
  type RankedOrder,
} from "@/domain/dailyPick";
import { healthOf } from "@/domain/deadlines";
import { SERVICE_LABELS } from "@/domain/types";
import { duplicateWarning } from "@/domain/warnings";
import { formatDate, plural } from "@/format";
import { today } from "@/server/clock";
import { listOrders } from "@/server/orders";

export default async function TodayPage({
  searchParams,
}: {
  searchParams: Promise<{
    mode?: string | string[];
    capacity?: string | string[];
  }>;
}) {
  const params = await searchParams;
  const isCustom = params.mode === "custom";

  const capacity = isCustom
    ? parseCapacity(params.capacity)
    : DAILY_PICK_SIZE;

  const orders = await listOrders();
  const currentDate = today();
  const ranked = rankOpenOrders(orders, currentDate);

  const picks = ranked.slice(0, capacity);
  const leftOut = ranked.slice(capacity);

  return (
    <>
      <div className="queue-tabs">
        <Link
          href="/today"
          className={!isCustom ? "queue-tab active" : "queue-tab"}
        >
          Today&apos;s {DAILY_PICK_SIZE}
        </Link>

        <Link
          href="/today?mode=custom"
          className={isCustom ? "queue-tab active" : "queue-tab"}
        >
          Custom capacity
        </Link>
      </div>

      <h1>
        {isCustom
          ? `Custom work queue — ${capacity} orders`
          : `Today's ${DAILY_PICK_SIZE}`}
      </h1>

      <p>
        The open orders with the least time to spare:
        working days left, minus one day for each step
        still to do. The deadline is our due date,
        or the customer&apos;s own date if that is sooner.
      </p>

      {isCustom && (
        <form
          method="GET"
          action="/today"
          className="capacity-form"
        >
          <input
            type="hidden"
            name="mode"
            value="custom"
          />

          <label htmlFor="capacity">
            Daily work capacity:
          </label>

          <input
            key={capacity}
            id="capacity"
            name="capacity"
            type="number"
            min={1}
            max={100}
            step={1}
            defaultValue={capacity}
            required
          />

          <button type="submit">
            Update capacity
          </button>

          <Link href="/today?mode=custom">
            Reset
          </Link>
        </form>
      )}

      <div className="capacity-summary">
        <div>
          <span>Open orders</span>
          <strong>{ranked.length}</strong>
        </div>

        <div>
          <span>Selected orders</span>
          <strong>{picks.length}</strong>
        </div>

        <div>
          <span>Remaining orders</span>
          <strong>{leftOut.length}</strong>
        </div>
      </div>

      {picks.length === 0 && (
        <p>No open orders to work on today.</p>
      )}

      <ol className="picks">
        {picks.map((pick) => (
          <li key={pick.order.reference}>
            <div>
              <Link href={`/orders/${pick.order.reference}`}>
                {pick.order.reference}
              </Link>{" "}
              {pick.order.customerName},{" "}
              {SERVICE_LABELS[pick.order.service]}{" "}
              <HealthBadge
                health={healthOf(pick.order, currentDate)}
              />
            </div>

            <strong>
              {suggestedAction(pick.order)}
            </strong>

            <div>{explain(pick)}</div>

            <div className="muted">
              Stage: <StageText order={pick.order} />
            </div>

            <div className="warning">
              {duplicateWarning(pick.order, orders)}
            </div>
          </li>
        ))}
      </ol>

      {leftOut.length > 0 && (
        <p>
          Not on today&apos;s list:{" "}
          {leftOut.map(({ order, daysToSpare }, index) => (
            <span key={order.reference}>
              {index > 0 && ", "}

              <Link href={`/orders/${order.reference}`}>
                {order.reference}
              </Link>{" "}

              ({spare(daysToSpare)})
            </span>
          ))}
          .
        </p>
      )}
    </>
  );
}

function explain(pick: RankedOrder): string {
  const whose = pick.deadlineIsCustomers
    ? "Customer needs it by"
    : "Due";

  const { workingDaysLeft: left } = pick;

  const when =
    left < 0
      ? `${plural(-left, "working day")} ago`
      : left === 0
        ? "today"
        : `${plural(left, "working day")} left`;

  const steps = `${plural(pick.stepsLeft, "step")} to go`;

  return `${whose} ${formatDate(pick.deadline)} (${when}), ${steps}: ${spare(pick.daysToSpare)}.`;
}

function spare(days: number): string {
  if (days < 0) {
    return `${plural(-days, "day")} short`;
  }

  return days === 0
    ? "no time to spare"
    : `${plural(days, "day")} to spare`;
}
