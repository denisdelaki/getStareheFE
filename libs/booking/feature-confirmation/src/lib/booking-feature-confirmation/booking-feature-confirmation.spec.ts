import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { BookingFeatureConfirmation } from './booking-feature-confirmation';

describe('BookingFeatureConfirmation', () => {
  async function render(): Promise<string> {
    await TestBed.configureTestingModule({
      imports: [BookingFeatureConfirmation],
      providers: [provideRouter([])],
    }).compileComponents();
    const fixture = TestBed.createComponent(BookingFeatureConfirmation);
    fixture.detectChanges();
    return (fixture.nativeElement as HTMLElement).textContent?.replace(/\s+/g, ' ') ?? '';
  }

  it('shows the confirmed stay exactly as designed', async () => {
    const text = await render();
    expect(text).toContain('We’re looking forward to you.');
    expect(text).toContain('Your stay is confirmed');
    expect(text).toContain('Three nights. Endless possibilities.');
    expect(text).toContain('Booking SH-2026-0482');
    expect(text).toContain('The Ocean Suite · 2 adults');
    expect(text).toContain('20 Nov 2026, 14:00 — 23 Nov 2026, 11:00');
    expect(text).toContain('Paid KES 97,440 · Visa ending 4242');
    expect(text).toContain('Your confirmation is on its way to your inbox.');
    expect(text).toContain('View my booking');
    expect(text).toContain('Add to calendar');
    expect(text).toContain('Download invoice');
    expect(text).toContain('Need anything before you arrive? Your concierge is one message away.');
  });

  it('renders all five booking steps with Confirmation active', async () => {
    await render();
    const items = document.querySelectorAll('lib-booking-stepper li');
    expect(items).toHaveLength(5);
    expect(items[4].getAttribute('aria-current')).toBe('step');
  });
});
