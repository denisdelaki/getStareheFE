import {
  addDays,
  addMonths,
  buildCalendarMonth,
  diffNights,
  formatDateString,
  formatDayDisplay,
  formatMonthHeader,
  getNairobiDateString,
  isAfter,
  isBefore,
  isSameOrAfter,
  isSameOrBefore,
  isValidDateString,
  parseDateParts,
} from './date-utils';

describe('date-utils', () => {
  describe('isValidDateString & parseDateParts', () => {
    it('validates correct dates', () => {
      expect(isValidDateString('2026-11-20')).toBe(true);
      expect(isValidDateString('2024-02-29')).toBe(true); // leap year
      expect(isValidDateString('2025-02-29')).toBe(false); // non-leap year
      expect(isValidDateString('2026-04-31')).toBe(false); // April has 30 days
      expect(isValidDateString('invalid')).toBe(false);
      expect(isValidDateString('')).toBe(false);
    });

    it('parses valid date parts', () => {
      expect(parseDateParts('2026-11-20')).toEqual({
        year: 2026,
        month: 11,
        day: 20,
      });
    });

    it('throws error for invalid format', () => {
      expect(() => parseDateParts('20-11-2026')).toThrow();
    });
  });

  describe('Nairobi timezone calculation (UTC+3, no DST)', () => {
    it('converts late UTC time to the next day in Nairobi', () => {
      // 2026-11-20 at 22:30 UTC is 2026-11-21 at 01:30 in Nairobi
      const lateUtc = new Date(Date.UTC(2026, 10, 20, 22, 30, 0));
      expect(getNairobiDateString(lateUtc)).toBe('2026-11-21');
    });

    it('converts daytime UTC correctly', () => {
      const dayUtc = new Date(Date.UTC(2026, 10, 20, 10, 0, 0));
      expect(getNairobiDateString(dayUtc)).toBe('2026-11-20');
    });
  });

  describe('addDays & boundaries', () => {
    it('adds days within month', () => {
      expect(addDays('2026-11-20', 3)).toBe('2026-11-23');
    });

    it('crosses month boundary correctly', () => {
      expect(addDays('2026-11-29', 3)).toBe('2026-12-02');
    });

    it('crosses year boundary correctly', () => {
      expect(addDays('2026-12-30', 3)).toBe('2027-01-02');
    });

    it('handles leap year in February', () => {
      expect(addDays('2024-02-28', 1)).toBe('2024-02-29');
      expect(addDays('2024-02-28', 2)).toBe('2024-03-01');
      expect(addDays('2026-02-28', 1)).toBe('2026-03-01');
    });
  });

  describe('diffNights', () => {
    it('computes stay nights', () => {
      expect(diffNights('2026-11-20', '2026-11-23')).toBe(3);
      expect(diffNights('2026-11-20', '2026-11-20')).toBe(0);
      expect(diffNights('2026-11-23', '2026-11-20')).toBe(0);
    });
  });

  describe('comparison utils', () => {
    it('evaluates relative ordering', () => {
      expect(isBefore('2026-11-20', '2026-11-23')).toBe(true);
      expect(isAfter('2026-11-23', '2026-11-20')).toBe(true);
      expect(isSameOrBefore('2026-11-20', '2026-11-20')).toBe(true);
      expect(isSameOrAfter('2026-11-20', '2026-11-20')).toBe(true);
    });
  });

  describe('formatting & calendar building', () => {
    it('formats display strings accurately', () => {
      expect(formatDayDisplay('2026-11-20')).toBe('20 Nov 2026');
      expect(formatMonthHeader(2026, 11)).toBe('November 2026');
    });

    it('builds calendar grid starting on Monday', () => {
      // November 1, 2026 is a Sunday (day 7). Monday start means 6 empty slots before Nov 1.
      const month = buildCalendarMonth(2026, 11);
      expect(month.header).toBe('November 2026');
      expect(month.days[0]).toBeNull();
      expect(month.days[5]).toBeNull();
      expect(month.days[6]?.dayNumber).toBe(1);
      expect(month.days[6]?.date).toBe('2026-11-01');
      expect(month.days[25]?.dayNumber).toBe(20);
      expect(month.days[25]?.date).toBe('2026-11-20');
    });

    it('adds months', () => {
      expect(addMonths(2026, 11, 1)).toEqual({ year: 2026, month: 12 });
      expect(addMonths(2026, 11, 2)).toEqual({ year: 2027, month: 1 });
      expect(addMonths(2026, 1, -1)).toEqual({ year: 2025, month: 12 });
    });
  });
});
