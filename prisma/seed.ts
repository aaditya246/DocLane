import { warningsFor } from "../src/domain/warnings";
import { db } from "../src/server/db";
import { parseOrders } from "../src/server/importOrders";
import sample from "./orders.json" with { type: "json" };

const reset = process.argv.includes("--reset");

if (reset) await db.order.deleteMany(); // history goes too, by cascade

if ((await db.order.count()) > 0) {
  console.log("Sample data already loaded. Run `npm run db:reset` to start again.");
} else {
  const orders = parseOrders(sample);
  await db.order.createMany({ data: orders });
  console.log(`Loaded ${orders.length} orders.`);
  for (const order of orders) {
    for (const warning of warningsFor(order, orders)) console.log(`  ${order.reference}: ${warning}`);
  }
}

await db.$disconnect();
