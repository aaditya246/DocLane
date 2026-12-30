import type { Health } from "./deadlines";
import { STAGES, type Stage } from "./types";

export const HEALTH_FILTERS = {
  "late-or-at-risk": { label: "Late or at risk", matches: ["LATE", "AT_RISK"] },
  late: { label: "Late", matches: ["LATE"] },
  "at-risk": { label: "At risk", matches: ["AT_RISK"] },
} satisfies Record<string, { label: string; matches: Health[] }>;

export type HealthFilter = keyof typeof HEALTH_FILTERS;
export type OrderFilter = { stage?: Stage; health?: HealthFilter };

/** Reads the filter from the URL. Unknown values are ignored, so an old link still works. */
export function parseFilter(params: Record<string, string | string[] | undefined>): OrderFilter {
  const { stage, health } = params;
  return {
    stage: STAGES.find((known) => known === stage),
    health: typeof health === "string" && Object.hasOwn(HEALTH_FILTERS, health)
      ? (health as HealthFilter)
      : undefined,
  };
}

export function matchesFilter(row: { stage: Stage; health: Health }, filter: OrderFilter): boolean {
  if (filter.stage && row.stage !== filter.stage) return false;
  if (!filter.health) return true;
  const allowed: Health[] = HEALTH_FILTERS[filter.health].matches;
  return allowed.includes(row.health);
}
