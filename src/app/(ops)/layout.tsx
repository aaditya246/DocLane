import Link from "next/link";
import type { ReactNode } from "react";
import { formatDate } from "@/format";
import { today } from "@/server/clock";

// These pages show live orders, so never serve a copy saved at build time.
export const dynamic = "force-dynamic";

export default function OpsLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <header className="bar">
        <strong>PaperTrail operations</strong>
        <nav>
          <Link href="/">All orders</Link>
          <Link href="/today">Today&apos;s 10</Link>
          <Link href="/track">Customer page</Link>
        </nav>
        <span className="muted">Today is {formatDate(today())}</span>
      </header>
      <main>{children}</main>
    </>
  );
}
