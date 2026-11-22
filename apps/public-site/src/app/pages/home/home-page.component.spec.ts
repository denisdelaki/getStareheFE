import { ComponentFixture, DeferBlockState, TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { provideRoomsApi } from '@org/catalog-data-access';
import { HomePageComponent } from './home-page.component';

describe('HomePageComponent', () => {
  let component: HomePageComponent;
  let fixture: ComponentFixture<HomePageComponent>;
  let router: Router;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [HomePageComponent],
      providers: [provideRouter([]), provideRoomsApi()],
    }).compileComponents();

    router = TestBed.inject(Router);
    jest.spyOn(router, 'navigate').mockImplementation(() => Promise.resolve(true));

    fixture = TestBed.createComponent(HomePageComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create and load featured rooms', () => {
    expect(component).toBeTruthy();
    expect(component.rooms().length).toBe(3);
  });

  it('should render all key section headings and copy accurately', async () => {
    // Render all deferred viewport sections
    const deferBlocks = await fixture.getDeferBlocks();
    for (const block of deferBlocks) {
      await block.render(DeferBlockState.Complete);
    }

    fixture.detectChanges();
    const text = fixture.nativeElement.textContent;

    // Hero
    expect(text).toContain('A SLOWER RHYTHM. A DEEPER CONNECTION.');
    expect(text).toContain('Somewhere you can just be.');
    expect(text).toContain('A secluded coastal sanctuary on Kenya’s sun-kissed shores.');
    expect(text).toContain('DIANI BEACH, KENYA   04°16′ S  39°35′ E');

    // Welcome Intro
    expect(text).toContain('WELCOME TO STAREHE HOUSE');
    expect(text).toContain('Not just a place.');
    expect(text).toContain('A feeling you take with you.');
    expect(text).toContain(
      'Barefoot mornings. Ocean-breeze afternoons. Spaces made for unhurried moments, and people who make you feel at home.'
    );

    // Rooms
    expect(text).toContain('ROOM TO UNWIND');
    expect(text).toContain('Your own little world.');
    expect(text).toContain('View all rooms →');
    expect(text).toContain('The Ocean Suite');
    expect(text).toContain('The Garden Retreat');
    expect(text).toContain('The Pool Villa');

    // Experiences
    expect(text).toContain('MORE THAN A STAY');
    expect(text).toContain('Follow your curiosity.');
    expect(text).toContain('Taste the coast');
    expect(text).toContain('Return to yourself');
    expect(text).toContain('Chase the horizon');

    // Testimonial
    expect(text).toContain('WORDS WE TREASURE');
    expect(text).toContain(
      '“The kind of place that stays with you long after the sand has left your shoes.”'
    );
    expect(text).toContain('AMELIA R.');
    expect(text).toContain('LONDON');
    expect(text).toContain('VERIFIED GUEST');

    // Location CTA
    expect(text).toContain('A LITTLE CLOSER TO PARADISE');
    expect(text).toContain('Find us where');
    expect(text).toContain('the ocean slows down.');
    expect(text).toContain('Diani Beach Road, Kwale County, Kenya');
    expect(text).toContain('45 minutes from Ukunda Airport');
    expect(text).toContain('Our team can arrange your arrival.');
    expect(text).toContain('Plan your arrival →');
  });

  it('should navigate to /search with query params on search emission', () => {
    component.handleSearch({
      checkIn: '2026-11-20',
      checkOut: '2026-11-23',
      adults: 2,
      rooms: 1,
      category: 'Rooms & suites',
    });

    expect(router.navigate).toHaveBeenCalledWith(['/search'], {
      queryParams: {
        checkIn: '2026-11-20',
        checkOut: '2026-11-23',
        adults: 2,
        rooms: 1,
        category: 'Rooms & suites',
      },
    });
  });
});
