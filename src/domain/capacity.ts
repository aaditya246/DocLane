
import { DAILY_PICK_SIZE } from "../config";

export function parseCapacity(
  value: string | string[] | undefined
): number {
  if (typeof value !== "string") {
    return DAILY_PICK_SIZE;
  }

  if (!/^\d+$/.test(value)) {
    return DAILY_PICK_SIZE;
  }

  const capacity = Number(value);

  if (
    !Number.isInteger(capacity) ||
    capacity < 1 ||
    capacity > 100
  ) {
    return DAILY_PICK_SIZE;
  }

  return capacity;
}
