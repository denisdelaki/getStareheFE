import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { RoomCardComponent } from './room-card.component';
import type { RoomSummary } from '@org/catalog-util';

const OCEAN_SUITE: RoomSummary = {
  id: 'room-1',
  slug: 'the-ocean-suite',
  title: 'The Ocean Suite',
  pricePerNight: 28000,
  area: 60,
  bed: 'King bed',
  feature: 'Ocean view',
  imageUrl: '/assets/images/home/room-ocean-suite.png',
  imageAlt: 'The Ocean Suite bedroom with canopy bed and ocean views',
};

describe('RoomCardComponent', () => {
  let component: RoomCardComponent;
  let fixture: ComponentFixture<RoomCardComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [RoomCardComponent],
      providers: [provideRouter([])],
    }).compileComponents();

    fixture = TestBed.createComponent(RoomCardComponent);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('room', OCEAN_SUITE);
    await fixture.whenStable();
  });

  it('should create with room data', () => {
    expect(component).toBeTruthy();
    expect(component.room().title).toBe('The Ocean Suite');
  });

  it('should format price and meta information accurately', () => {
    fixture.detectChanges();
    const text = fixture.nativeElement.textContent;
    expect(text).toContain('FROM KES 28,000 / NIGHT');
    expect(text).toContain('The Ocean Suite');
    expect(text).toContain('60 m²');
    expect(text).toContain('King bed');
    expect(text).toContain('Ocean view');
    expect(text).toContain('Discover your stay');
  });

  it('should provide accessible link name and routerLink to /stay/:slug', () => {
    fixture.detectChanges();
    const anchor = fixture.nativeElement.querySelector('a');
    expect(anchor).toBeTruthy();
    expect(anchor.getAttribute('aria-label')).toContain('The Ocean Suite');
    expect(anchor.getAttribute('href')).toBe('/stay/the-ocean-suite');
  });
});
