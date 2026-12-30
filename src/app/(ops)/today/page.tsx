import Link from "next/link";
import { HealthBadge, StageText } from "@/components/OrderBits";
import { DAILY_PICK_SIZE } from "@/config";
import { rankOpenOrders, suggestedAction, type RankedOrder } from "@/domain/dailyPick";
import { healthOf } from "@/domain/deadlines";
import { SERVICE_LABELS } from "@/domain/types";
import { duplicateWarning } from "@/domain/warnings";
import { formatDate, plural } from "@/format";
import { today } from "@/server/clock";
import { listOrders } from "@/server/orders";

export default async function TodayPage() {
  const orders = await listOrders();
  const ranked = rankOpenOrders(orders, today());
  const picks = ranked.slice(0, DAILY_PICK_SIZE);
  const leftOut = ranked.slice(DAILY_PICK_SIZE);

  return (
    <>
      <h1>Today&apos;s {DAILY_PICK_SIZE}</h1>
      <p>
        The open orders with the least time to spare: working days left, minus one day for each step
        still to do. The deadline is our due date, or the customer&apos;s own date if that is
        sooner.
      </p>
      <ol className="picks">
        {picks.map((pick) => (
          <li key={pick.order.reference}>
            <div>
              <Link href={`/orders/${pick.order.reference}`}>{pick.order.reference}</Link>{" "}
              {pick.order.customerName}, {SERVICE_LABELS[pick.order.service]}{" "}
              <HealthBadge health={healthOf(pick.order, today())} />
            </div>
            <strong>{suggestedAction(pick.order)}</strong>
            <div>{explain(pick)}</div>
            <div className="muted">
              Stage: <StageText order={pick.order} />
            </div>
            <div className="warning">{duplicateWarning(pick.order, orders)}</div>
          </li>
        ))}
      </ol>
      {leftOut.length > 0 && (
        <p>
          Not on today&apos;s list:{" "}
          {leftOut.map(({ order, daysToSpare }, index) => (
            <span key={order.reference}>
              {index > 0 && ", "}
              <Link href={`/orders/${order.reference}`}>{order.reference}</Link> (
              {spare(daysToSpare)})
            </span>
          ))}
          .
        </p>
      )}
    </>
  );
}

function explain(pick: RankedOrder): string {
  const whose = pick.deadlineIsCustomers ? "Customer needs it by" : "Due";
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
  if (days < 0) return `${plural(-days, "day")} short`;
  return days === 0 ? "no time to spare" : `${plural(days, "day")} to spare`;
}
