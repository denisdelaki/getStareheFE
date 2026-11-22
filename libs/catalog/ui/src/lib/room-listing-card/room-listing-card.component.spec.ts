import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import type { RoomListing } from '@org/catalog-util';
import { RoomListingCardComponent } from './room-listing-card.component';

const LISTING: RoomListing = {
  id: 'room-1',
  slug: 'the-ocean-suite',
  title: 'The Ocean Suite',
  pricePerNight: 28000,
  area: 60,
  bed: 'King bed',
  feature: 'Ocean view',
  imageUrl: '/assets/images/home/room-ocean-suite.webp',
  imageAlt: 'The Ocean Suite',
  amenities: ['Wi-Fi', 'Breakfast', 'Air conditioning'],
  availability: 'available',
};

describe('RoomListingCardComponent', () => {
  let fixture: ComponentFixture<RoomListingCardComponent>;
  const text = () => (fixture.nativeElement as HTMLElement).textContent?.replace(/\s+/g, ' ') ?? '';

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [RoomListingCardComponent],
      providers: [provideRouter([])],
    }).compileComponents();
    fixture = TestBed.createComponent(RoomListingCardComponent);
    fixture.componentRef.setInput('listing', LISTING);
    fixture.detectChanges();
  });

  it('renders title, meta, amenities, price and availability', () => {
    expect(text()).toContain('The Ocean Suite');
    expect(text()).toContain('60 m² · King bed · Ocean view');
    expect(text()).toContain('Wi-Fi · Breakfast · Air conditioning');
    expect(text()).toContain('KES 28,000');
    expect(text()).toContain('per night · taxes included');
    expect(text()).toContain('Available');
  });

  it('emits the toggled compare state and reflects it with aria-pressed', () => {
    const emitted: boolean[] = [];
    fixture.componentInstance.comparedChange.subscribe((v) => emitted.push(v));
    const compare = fixture.nativeElement.querySelector(
      'button[aria-label="Compare The Ocean Suite"]'
    ) as HTMLButtonElement;
    expect(compare.getAttribute('aria-pressed')).toBe('false');

    compare.click();
    expect(emitted).toEqual([true]);

    fixture.componentRef.setInput('compared', true);
    fixture.detectChanges();
    expect(compare.getAttribute('aria-pressed')).toBe('true');
  });

  it('links Book now to the booking flow with the room slug', () => {
    const book = fixture.nativeElement.querySelector('a[aria-label="Book The Ocean Suite"]');
    expect(book.getAttribute('href')).toBe('/booking?room=the-ocean-suite');
  });

  it('shows a disabled Sold out button instead of a booking link', () => {
    fixture.componentRef.setInput('listing', { ...LISTING, availability: 'sold-out' });
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('a[aria-label="Book The Ocean Suite"]')).toBeNull();
    const buttons = [...fixture.nativeElement.querySelectorAll('button')] as HTMLButtonElement[];
    const soldOut = buttons.find((b) => b.textContent?.includes('Sold out'));
    expect(soldOut?.disabled).toBe(true);
  });
});
