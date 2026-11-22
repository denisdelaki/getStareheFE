import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { CONCIERGE_REPLY_DELAY_MS } from '@org/chatbot-data-access';
import { ConciergePageComponent } from './concierge-page.component';

describe('ConciergePageComponent', () => {
  async function render() {
    await TestBed.configureTestingModule({
      imports: [ConciergePageComponent],
      providers: [provideRouter([]), { provide: CONCIERGE_REPLY_DELAY_MS, useValue: 0 }],
    }).compileComponents();
    const fixture = TestBed.createComponent(ConciergePageComponent);
    fixture.detectChanges();
    const el = fixture.nativeElement as HTMLElement;
    return { fixture, el, text: () => el.textContent?.replace(/\s+/g, ' ') ?? '' };
  }

  it('renders the concierge conversation as designed', async () => {
    const { el, text } = await render();
    expect(text()).toContain('A stay, shaped around you.');
    expect(text()).toContain('Your Starehe concierge');
    expect(text()).toContain('Always here for you · EN');
    expect(text()).toContain('Karibu, Amelia. How can I make your stay a little more special?');
    for (const label of ['Check room availability', 'View menu', 'Book a spa session', 'Talk to reception']) {
      expect(text()).toContain(label);
    }
    expect(text()).toContain('An ocean-view suite for 20–23 Nov?');
    expect(text()).toContain('I found something you’ll love.');
    expect(text()).toContain('The Ocean Suite');
    expect(text()).toContain('2 guests · 3 nights');
    expect(text()).toContain('KES 97,440 incl. taxes');
    expect(text()).toContain('Concierge is here');
    expect(el.querySelector('input[placeholder="Ask anything..."]')).toBeTruthy();
    expect(el.querySelector('a[href="/booking?room=the-ocean-suite"]')?.textContent).toContain('Reserve suite');
  });

  it('sends a quick action and shows the concierge reply', async () => {
    const { fixture, el, text } = await render();
    const menu = [...el.querySelectorAll('button')].find((b) => b.textContent?.trim() === 'View menu');
    menu?.click();
    fixture.detectChanges();
    expect(text()).toContain('Concierge is typing');

    await new Promise((resolve) => setTimeout(resolve, 10));
    fixture.detectChanges();
    expect(text()).toContain('Of course. I’ve passed this to our team');
    expect(text()).toContain('Concierge is here');
  });

  it('sends typed messages through the form and clears the field', async () => {
    const { fixture, el, text } = await render();
    const input = el.querySelector('input#concierge-message') as HTMLInputElement;
    input.value = 'A table for two tonight';
    el.querySelector('form')?.dispatchEvent(new Event('submit'));
    fixture.detectChanges();
    expect(text()).toContain('A table for two tonight');
    expect(input.value).toBe('');
  });
});
