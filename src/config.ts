import type { Service } from "./domain/types";

/**
 * The date the app treats as today. Change it here and nowhere else.
 * Set it to null to use the real date.
 */
export const TODAY: string | null = "2027-01-11";

/** Used to show times, and to work out the real date when TODAY is null. */
export const TIME_ZONE = "Asia/Kolkata";

/** Working days allowed for each service, counted from the first working day after receipt. */
export const TARGET_WORKING_DAYS: Record<Service, number> = {
  POLICE_CERT: 10,
  APOSTILLE: 7,
  FINGERPRINT: 3,
};

/** An order is at risk when it is due today or within this many working days. */
export const AT_RISK_WORKING_DAYS = 2;

/** How many orders the operations lead has time for in a day. */
export const DAILY_PICK_SIZE = 10;
