import { ComponentFixture, TestBed } from '@angular/core/testing';
import { BookingSearchBarComponent, StaySearchQuery } from './booking-search-bar.component';

describe('BookingSearchBarComponent', () => {
  let component: BookingSearchBarComponent;
  let fixture: ComponentFixture<BookingSearchBarComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [BookingSearchBarComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(BookingSearchBarComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should initialize with design sample defaults', () => {
    expect(component).toBeTruthy();
    expect(component.adultsCount()).toBe(2);
    expect(component.roomsCount()).toBe(1);
    expect(component.selectedCategory()).toBe('Rooms & suites');
    expect(component.formattedGuests()).toBe('2 adults · 1 room');
  });

  it('should emit StaySearchQuery when find your stay is clicked', () => {
    let emittedQuery: StaySearchQuery | undefined;
    component.search.subscribe((q) => (emittedQuery = q));

    component.emitSearch();

    expect(emittedQuery).toBeDefined();
    expect(emittedQuery?.adults).toBe(2);
    expect(emittedQuery?.rooms).toBe(1);
    expect(emittedQuery?.category).toBe('Rooms & suites');
    expect(emittedQuery?.checkIn).toBe('2026-11-20');
    expect(emittedQuery?.checkOut).toBe('2026-11-23');
  });

  it('should update adults count and formatted string on increment/decrement', () => {
    component.incrementAdults();
    expect(component.adultsCount()).toBe(3);
    expect(component.formattedGuests()).toBe('3 adults · 1 room');

    component.decrementAdults();
    expect(component.adultsCount()).toBe(2);
  });
});
