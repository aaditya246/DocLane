import Link from "next/link";
import { HealthBadge, StageText, Warnings } from "@/components/OrderBits";
import { dueDate, healthOf } from "@/domain/deadlines";
import { HEALTH_FILTERS, matchesFilter, parseFilter } from "@/domain/orderFilter";
import { SERVICE_LABELS, STAGE_LABELS, STAGES } from "@/domain/types";
import { warningsFor } from "@/domain/warnings";
import { formatDate, plural } from "@/format";
import { today } from "@/server/clock";
import { listOrders } from "@/server/orders";

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

export default async function OrdersPage({ searchParams }: Props) {
  const filter = parseFilter(await searchParams);
  const orders = await listOrders();
  const rows = orders
    .map((order) => ({
      order,
      stage: order.stage,
      due: dueDate(order),
      health: healthOf(order, today()),
      warnings: warningsFor(order, orders),
    }))
    .filter((row) => matchesFilter(row, filter))
    // Soonest due first, with delivered orders at the bottom.
    .sort(
      (a, b) =>
        Number(a.stage === "DELIVERED") - Number(b.stage === "DELIVERED") ||
        a.due.localeCompare(b.due),
    );

  return (
    <>
      <h1>Orders</h1>
      <form className="filters">
        <label>
          Stage
          <select name="stage" defaultValue={filter.stage ?? ""}>
            <option value="">All stages</option>
            {STAGES.map((stage) => (
              <option key={stage} value={stage}>
                {STAGE_LABELS[stage]}
              </option>
            ))}
          </select>
        </label>
        <label>
          Status
          <select name="health" defaultValue={filter.health ?? ""}>
            <option value="">Any status</option>
            {Object.entries(HEALTH_FILTERS).map(([value, { label }]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </label>
        <button>Filter</button>
        <Link href="/">Clear</Link>
      </form>
      <p className="muted">{plural(rows.length, "order")}</p>
      <div className="scroll">
        <table>
          <thead>
            <tr>
              <th>Order</th>
              <th>Service</th>
              <th>Stage</th>
              <th>Due</th>
              <th>Status</th>
              <th>Check</th>
            </tr>
          </thead>
          <tbody>
            {rows.map(({ order, due, health, warnings }) => (
              <tr key={order.reference}>
                <td>
                  <Link href={`/orders/${order.reference}`}>{order.reference}</Link>
                  <br />
                  {order.customerName}
                </td>
                <td>{SERVICE_LABELS[order.service]}</td>
                <td>
                  <StageText order={order} />
                  <br />
                  <span className="muted">since {formatDate(order.stageSince)}</span>
                </td>
                <td className="date">{formatDate(due)}</td>
                <td>
                  <HealthBadge health={health} />
                </td>
                <td>
                  <Warnings warnings={warnings} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {rows.length === 0 && <p>No orders match this filter.</p>}
    </>
  );
}
