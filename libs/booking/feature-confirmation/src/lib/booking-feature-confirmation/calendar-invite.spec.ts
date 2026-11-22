import { buildCalendarInvite } from './calendar-invite';

describe('buildCalendarInvite', () => {
  it('emits a UTC iCalendar event for the stay', () => {
    const ics = buildCalendarInvite({
      reference: 'SH-2026-0482',
      summary: 'Stay at Starehe House, The Ocean Suite',
      start: '2026-11-20T14:00:00+03:00',
      end: '2026-11-23T11:00:00+03:00',
      location: 'Diani Beach Road, Kwale County',
    });
    expect(ics).toContain('BEGIN:VCALENDAR');
    expect(ics).toContain('UID:SH-2026-0482@starehehouse.com');
    expect(ics).toContain('DTSTART:20261120T110000Z');
    expect(ics).toContain('DTEND:20261123T080000Z');
    expect(ics).toContain('SUMMARY:Stay at Starehe House\\, The Ocean Suite');
    expect(ics.endsWith('END:VCALENDAR')).toBe(true);
  });
});
