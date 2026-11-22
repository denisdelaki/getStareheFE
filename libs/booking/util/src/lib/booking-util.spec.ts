import { TestBed } from '@angular/core/testing';
import { STABLE_CLOCK } from './booking-util';

describe('BookingUtil', () => {
  it('provides the default stable clock in Africa/Nairobi timezone', () => {
    const clock = TestBed.inject(STABLE_CLOCK);
    expect(clock).toBe('2026-11-20');
  });
});
