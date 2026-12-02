export const APP_TIMEZONE = "America/Toronto";

export type CalendarDate = {
  year: number;
  month: number;
  day: number;
};

function pad(value: number): string {
  return String(value).padStart(2, "0");
}

export function daysInMonth(year: number, month: number): number {
  return new Date(Date.UTC(year, month, 0)).getUTCDate();
}

export function toISODate(date: CalendarDate): string {
  return `${date.year}-${pad(date.month)}-${pad(date.day)}`;
}

export function parseISODate(value: string): CalendarDate | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  if (month < 1 || month > 12) return null;
  if (day < 1 || day > daysInMonth(year, month)) return null;
  return { year, month, day };
}

export function calendarDateFromInstant(
  instant: Date,
  timeZone = APP_TIMEZONE,
): CalendarDate {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(instant);
  const year = Number(parts.find((part) => part.type === "year")?.value);
  const month = Number(parts.find((part) => part.type === "month")?.value);
  const day = Number(parts.find((part) => part.type === "day")?.value);
  return { year, month, day };
}

export function todayISO(now = new Date()): string {
  return toISODate(calendarDateFromInstant(now));
}

export function currentMonthKey(now = new Date()): string {
  const { year, month } = calendarDateFromInstant(now);
  return `${year}-${pad(month)}`;
}

export function monthRange(
  monthKey: string,
): { start: string; end: string } | null {
  const match = /^(\d{4})-(\d{2})$/.exec(monthKey);
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]);
  if (month < 1 || month > 12) return null;
  return {
    start: `${year}-${pad(month)}-01`,
    end: `${year}-${pad(month)}-${pad(daysInMonth(year, month))}`,
  };
}

export function readMonth(value: string | undefined, now = new Date()): string {
  if (value && monthRange(value)) return value;
  return currentMonthKey(now);
}

export function shiftMonth(monthKey: string, delta: number): string | null {
  const match = /^(\d{4})-(\d{2})$/.exec(monthKey);
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]);
  if (month < 1 || month > 12) return null;
  const index = year * 12 + (month - 1) + delta;
  const nextYear = Math.floor(index / 12);
  const nextMonth = (((index % 12) + 12) % 12) + 1;
  return `${nextYear}-${pad(nextMonth)}`;
}

export function lastNMonthKeys(count: number, now = new Date()): string[] {
  const current = currentMonthKey(now);
  const keys: string[] = [];
  for (let offset = count - 1; offset >= 0; offset -= 1) {
    const key = shiftMonth(current, -offset);
    if (key) keys.push(key);
  }
  return keys;
}

function formatUtc(date: CalendarDate, options: Intl.DateTimeFormatOptions): string {
  return new Intl.DateTimeFormat("en-US", {
    ...options,
    timeZone: "UTC",
  }).format(new Date(Date.UTC(date.year, date.month - 1, date.day)));
}

export function formatMonthLabel(monthKey: string): string {
  const range = monthRange(monthKey);
  if (!range) return monthKey;
  const parsed = parseISODate(range.start);
  if (!parsed) return monthKey;
  return formatUtc(parsed, { month: "long", year: "numeric" });
}

export function formatMonthShort(monthKey: string): string {
  const range = monthRange(monthKey);
  if (!range) return monthKey;
  const parsed = parseISODate(range.start);
  if (!parsed) return monthKey;
  return formatUtc(parsed, { month: "short" });
}

export function formatShortDate(iso: string): string {
  const parsed = parseISODate(iso);
  if (!parsed) return iso;
  return formatUtc(parsed, { month: "short", day: "numeric" });
}

export function localDateFromIso(iso: string): Date | undefined {
  const parsed = parseISODate(iso);
  if (!parsed) return undefined;
  return new Date(parsed.year, parsed.month - 1, parsed.day);
}

export function isoFromLocalDate(date: Date): string {
  return toISODate({
    year: date.getFullYear(),
    month: date.getMonth() + 1,
    day: date.getDate(),
  });
}

export function dateInMonth(iso: string, monthKey: string): boolean {
  const range = monthRange(monthKey);
  if (!range || !parseISODate(iso)) return false;
  return iso >= range.start && iso <= range.end;
}
