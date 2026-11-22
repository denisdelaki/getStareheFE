import { TestBed } from '@angular/core/testing';
import { BookingStepperComponent } from './booking-stepper.component';

describe('BookingStepperComponent', () => {
  it('marks earlier steps complete and the active step as current', async () => {
    await TestBed.configureTestingModule({ imports: [BookingStepperComponent] }).compileComponents();
    const fixture = TestBed.createComponent(BookingStepperComponent);
    fixture.componentRef.setInput('current', 4);
    fixture.detectChanges();

    const el = fixture.nativeElement as HTMLElement;
    const items = el.querySelectorAll('li');
    expect(items).toHaveLength(5);
    expect(items[4].getAttribute('aria-current')).toBe('step');
    expect(items[3].getAttribute('aria-current')).toBeNull();
    expect(el.querySelectorAll('.sr-only')).toHaveLength(4);
    expect(items[4].textContent?.replace(/\s+/g, ' ').trim()).toBe('05 Confirmation');
    expect(items[0].textContent).toContain('Dates & guests');
  });
});
