import { TIME_ZONE, TODAY } from "@/config";

function realToday(): string {
  // The en-CA locale writes dates as YYYY-MM-DD.
  return new Date().toLocaleDateString("en-CA", { timeZone: TIME_ZONE });
}

export function today(): string {
  return TODAY ?? realToday();
}

/** The real time of day, moved onto the app's "today", so history lines up with stage dates. */
export function now(): Date {
  return new Date(Date.now() + Date.parse(today()) - Date.parse(realToday()));
}
