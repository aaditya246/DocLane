// Calendar dates are "YYYY-MM-DD" strings, which also sort and compare correctly as text.
// The maths is done in UTC so the server's own time zone can never shift a date.

const DAY_MS = 24 * 60 * 60 * 1000;

function shift(date: string, days: number): string {
  return new Date(Date.parse(date) + days * DAY_MS).toISOString().slice(0, 10);
}

/** Monday to Friday. Public holidays are ignored, as the brief asks. */
export function isWorkingDay(date: string): boolean {
  const weekday = new Date(date).getUTCDay();
  return weekday !== 0 && weekday !== 6;
}

/** The nth working day after `date`. Day 1 is the first working day after it. */
export function addWorkingDays(date: string, count: number): string {
  let current = date;
  for (let remaining = count; remaining > 0; ) {
    current = shift(current, 1);
    if (isWorkingDay(current)) remaining--;
  }
  return current;
}

/** Working days after `from`, up to and including `to`. Negative when `to` is in the past. */
export function workingDaysBetween(from: string, to: string): number {
  if (to < from) return -workingDaysBetween(to, from);
  let count = 0;
  for (let current = from; current < to; ) {
    current = shift(current, 1);
    if (isWorkingDay(current)) count++;
  }
  return count;
}
