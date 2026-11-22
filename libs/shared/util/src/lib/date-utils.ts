/**
 * Date utilities for hotel stay management.
 * All calendar dates are represented as ISO 'YYYY-MM-DD' strings.
 * This ensures strict invariance across client/server timezones, DST changes,
 * and preserves Africa/Nairobi (UTC+3) calendar alignment.
 */

export type DateString = string; // YYYY-MM-DD format

const DATE_REGEX = /^(\d{4})-(\d{2})-(\d{2})$/;

export function isValidDateString(val: string): boolean {
  if (!val || typeof val !== 'string') return false;
  const match = DATE_REGEX.exec(val);
  if (!match) return false;
  const y = parseInt(match[1], 10);
  const m = parseInt(match[2], 10);
  const d = parseInt(match[3], 10);
  if (m < 1 || m > 12 || d < 1 || d > 31) return false;
  const testDate = new Date(Date.UTC(y, m - 1, d));
  return (
    testDate.getUTCFullYear() === y &&
    testDate.getUTCMonth() === m - 1 &&
    testDate.getUTCDate() === d
  );
}

export function parseDateParts(dateStr: DateString): { year: number; month: number; day: number } {
  const match = DATE_REGEX.exec(dateStr);
  if (!match) {
    throw new Error(`Invalid date string: "${dateStr}". Expected YYYY-MM-DD.`);
  }
  return {
    year: parseInt(match[1], 10),
    month: parseInt(match[2], 10),
    day: parseInt(match[3], 10),
  };
}

export function formatDateString(year: number, month: number, day: number): DateString {
  const y = String(year).padStart(4, '0');
  const m = String(month).padStart(2, '0');
  const d = String(day).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/**
 * Returns today's date in Africa/Nairobi (UTC+3, no DST).
 */
export function getNairobiDateString(clockDate = new Date()): DateString {
  // Nairobi is UTC+3 hours year-round
  const NAIROBI_OFFSET_MS = 3 * 60 * 60 * 1000;
  const nairobiTime = new Date(clockDate.getTime() + NAIROBI_OFFSET_MS);
  return formatDateString(
    nairobiTime.getUTCFullYear(),
    nairobiTime.getUTCMonth() + 1,
    nairobiTime.getUTCDate()
  );
}

export function addDays(dateStr: DateString, days: number): DateString {
  const { year, month, day } = parseDateParts(dateStr);
  const dt = new Date(Date.UTC(year, month - 1, day + days));
  return formatDateString(dt.getUTCFullYear(), dt.getUTCMonth() + 1, dt.getUTCDate());
}

export function diffNights(checkIn: DateString, checkOut: DateString): number {
  const pIn = parseDateParts(checkIn);
  const pOut = parseDateParts(checkOut);
  const msIn = Date.UTC(pIn.year, pIn.month - 1, pIn.day);
  const msOut = Date.UTC(pOut.year, pOut.month - 1, pOut.day);
  const diffDays = Math.round((msOut - msIn) / (24 * 60 * 60 * 1000));
  return Math.max(0, diffDays);
}

export function isBefore(dateA: DateString, dateB: DateString): boolean {
  return dateA < dateB;
}

export function isAfter(dateA: DateString, dateB: DateString): boolean {
  return dateA > dateB;
}

export function isSameOrBefore(dateA: DateString, dateB: DateString): boolean {
  return dateA <= dateB;
}

export function isSameOrAfter(dateA: DateString, dateB: DateString): boolean {
  return dateA >= dateB;
}

const MONTH_NAMES_SHORT = [
  'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
  'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
];

const MONTH_NAMES_FULL = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

/**
 * Format date as "20 Nov 2026"
 */
export function formatDayDisplay(dateStr: DateString): string {
  const { year, month, day } = parseDateParts(dateStr);
  const monthName = MONTH_NAMES_SHORT[month - 1];
  return `${day} ${monthName} ${year}`;
}

/**
 * Format month header as "November 2026"
 */
export function formatMonthHeader(year: number, month: number): string {
  return `${MONTH_NAMES_FULL[month - 1]} ${year}`;
}

export interface CalendarDay {
  readonly date: DateString;
  readonly dayNumber: number;
  readonly isCurrentMonth: boolean;
  readonly dayOfWeek: number; // 1 (Mon) - 7 (Sun)
}

export interface CalendarMonth {
  readonly year: number;
  readonly month: number;
  readonly header: string;
  readonly days: readonly (CalendarDay | null)[];
}

/**
 * Builds a month grid starting on Monday. Leading empty slots are represented as null.
 */
export function buildCalendarMonth(year: number, month: number): CalendarMonth {
  const firstDayUtc = new Date(Date.UTC(year, month - 1, 1));
  // JS day: 0=Sun, 1=Mon, ..., 6=Sat -> Convert to Mon=1..Sun=7
  const jsDay = firstDayUtc.getUTCDay();
  const leadEmptyCount = jsDay === 0 ? 6 : jsDay - 1;

  const lastDayUtc = new Date(Date.UTC(year, month, 0));
  const daysInMonth = lastDayUtc.getUTCDate();

  const days: (CalendarDay | null)[] = [];
  for (let i = 0; i < leadEmptyCount; i++) {
    days.push(null);
  }

  for (let d = 1; d <= daysInMonth; d++) {
    const curDate = new Date(Date.UTC(year, month - 1, d));
    const dow = curDate.getUTCDay() === 0 ? 7 : curDate.getUTCDay();
    days.push({
      date: formatDateString(year, month, d),
      dayNumber: d,
      isCurrentMonth: true,
      dayOfWeek: dow,
    });
  }

  return {
    year,
    month,
    header: formatMonthHeader(year, month),
    days,
  };
}

export function addMonths(year: number, month: number, count: number): { year: number; month: number } {
  let totalMonths = year * 12 + (month - 1) + count;
  const newYear = Math.floor(totalMonths / 12);
  const newMonth = (totalMonths % 12) + 1;
  return { year: newYear, month: newMonth };
}
