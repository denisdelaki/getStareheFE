import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { DiningFeatureOrderTracking } from './dining-feature-order-tracking';

describe('DiningFeatureOrderTracking', () => {
  async function render(): Promise<HTMLElement> {
    await TestBed.configureTestingModule({
      imports: [DiningFeatureOrderTracking],
      providers: [provideRouter([])],
    }).compileComponents();
    const fixture = TestBed.createComponent(DiningFeatureOrderTracking);
    fixture.detectChanges();
    return fixture.nativeElement as HTMLElement;
  }

  it('shows the order, ETA and delivery details exactly as designed', async () => {
    const text = (await render()).textContent?.replace(/\s+/g, ' ') ?? '';
    expect(text).toContain('Good things are on their way.');
    expect(text).toContain('Order SH-1048 / Paid KES 5,040');
    expect(text).toContain('Arriving in 15–20 minutes');
    expect(text).toContain('Our kitchen is preparing your order with care.');
    expect(text).toContain('Deliver to Suite 204');
    expect(text).toContain('1 × Swahili grilled catch');
    expect(text).toContain('KES 2,400');
    expect(text).toContain('1 × Garden harvest bowl');
    expect(text).toContain('KES 1,600');
    expect(text).toContain('Special instructions: No peanuts. Sauce on the side.');
    expect(text).toContain('Contact the kitchen');
    expect(text).toContain('Back to dining');
  });

  it('marks Received and Preparing as done and Preparing as current', async () => {
    const el = await render();
    const items = el.querySelectorAll('ol[aria-label="Order progress"] li');
    expect(items).toHaveLength(4);
    expect(items[1].getAttribute('aria-current')).toBe('step');
    const states = [...items].map((li) => li.querySelector('.sr-only')?.textContent);
    expect(states).toEqual(['Completed:', 'Completed:', 'Upcoming:', 'Upcoming:']);
  });
});
