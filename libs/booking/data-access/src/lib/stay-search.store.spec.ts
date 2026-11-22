import { TestBed } from '@angular/core/testing';
import { StaySearchStore } from './stay-search.store';
import { STABLE_CLOCK } from '@org/booking-util';

describe('StaySearchStore', () => {
  let store: StaySearchStore;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        StaySearchStore,
        { provide: STABLE_CLOCK, useValue: '2026-11-20' },
      ],
    });
    store = TestBed.inject(StaySearchStore);
  });

  it('initializes with default clock values (2026-11-20 to 2026-11-23)', () => {
    expect(store.checkIn()).toBe('2026-11-20');
    expect(store.checkOut()).toBe('2026-11-23');
    expect(store.nights()).toBe(3);
    expect(store.isValid()).toBe(true);
    expect(store.adults()).toBe(2);
    expect(store.rooms()).toBe(1);
    expect(store.checkInDisplay()).toBe('20 Nov 2026');
    expect(store.checkOutDisplay()).toBe('23 Nov 2026');
  });

  it('updates check-in and resets check-out if check-in is after current check-out', () => {
    store.setCheckIn('2026-11-25');
    expect(store.checkIn()).toBe('2026-11-25');
    expect(store.checkOut()).toBe('2026-11-26');
    expect(store.nights()).toBe(1);
    expect(store.isValid()).toBe(true);
  });

  it('updates date range atomically', () => {
    store.setDateRange('2026-12-01', '2026-12-07');
    expect(store.checkIn()).toBe('2026-12-01');
    expect(store.checkOut()).toBe('2026-12-07');
    expect(store.nights()).toBe(6);
    expect(store.stayRangeDisplay()).toBe('1 Dec 2026 — 7 Dec 2026 (6 nights)');
  });

  it('syncs correctly from query params', () => {
    store.syncFromQueryParams({
      checkIn: '2026-11-22',
      checkOut: '2026-11-28',
      adults: '4',
      rooms: '2',
      category: 'Ocean suites',
    });

    expect(store.checkIn()).toBe('2026-11-22');
    expect(store.checkOut()).toBe('2026-11-28');
    expect(store.nights()).toBe(6);
    expect(store.adults()).toBe(4);
    expect(store.rooms()).toBe(2);
    expect(store.category()).toBe('Ocean suites');
  });

  it('resets to defaults when reset() is called', () => {
    store.setDateRange('2026-12-10', '2026-12-15');
    store.setGuests(4);
    store.reset();

    expect(store.checkIn()).toBe('2026-11-20');
    expect(store.checkOut()).toBe('2026-11-23');
    expect(store.adults()).toBe(2);
  });
});
