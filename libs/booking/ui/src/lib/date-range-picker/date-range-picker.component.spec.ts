import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DateRangePickerComponent } from './date-range-picker.component';
import { STABLE_CLOCK } from '@org/booking-util';

describe('DateRangePickerComponent', () => {
  let component: DateRangePickerComponent;
  let fixture: ComponentFixture<DateRangePickerComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DateRangePickerComponent],
      providers: [{ provide: STABLE_CLOCK, useValue: '2026-11-20' }],
    }).compileComponents();

    fixture = TestBed.createComponent(DateRangePickerComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('initializes with default clock check-in and check-out', () => {
    expect(component.checkIn()).toBe('2026-11-20');
    expect(component.checkOut()).toBe('2026-11-23');
    expect(component.nights()).toBe(3);
    expect(component.checkInFormatted()).toBe('20 Nov 2026');
    expect(component.checkOutFormatted()).toBe('23 Nov 2026');
  });

  it('selects dates interactively: start then end', () => {
    component.selectDate('2026-11-22');
    expect(component.checkIn()).toBe('2026-11-22');
    expect(component.checkOut()).toBe('');
    expect(component.selectingState()).toBe('end');

    component.selectDate('2026-11-27');
    expect(component.checkIn()).toBe('2026-11-22');
    expect(component.checkOut()).toBe('2026-11-27');
    expect(component.nights()).toBe(5);
  });

  it('disables dates prior to minDate', () => {
    expect(component.isDateDisabled('2026-11-19')).toBe(true);
    expect(component.isDateDisabled('2026-11-20')).toBe(false);
  });

  it('clears selection on clearSelection()', () => {
    component.clearSelection();
    expect(component.checkIn()).toBe('');
    expect(component.checkOut()).toBe('');
    expect(component.nights()).toBe(0);
  });

  it('handles keyboard navigation with arrow keys and Enter', () => {
    component.focusedDate.set('2026-11-20');
    const eventRight = new KeyboardEvent('keydown', { key: 'ArrowRight' });
    component.onKeyDown(eventRight);
    expect(component.focusedDate()).toBe('2026-11-21');

    const eventDown = new KeyboardEvent('keydown', { key: 'ArrowDown' });
    component.onKeyDown(eventDown);
    expect(component.focusedDate()).toBe('2026-11-28');
  });

  it('supports ControlValueAccessor writeValue', () => {
    component.writeValue({ checkIn: '2026-12-05', checkOut: '2026-12-10' });
    expect(component.checkIn()).toBe('2026-12-05');
    expect(component.checkOut()).toBe('2026-12-10');
    expect(component.nights()).toBe(5);
  });
});
