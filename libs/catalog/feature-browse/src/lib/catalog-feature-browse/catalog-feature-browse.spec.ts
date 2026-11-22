import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { CatalogFeatureBrowse } from './catalog-feature-browse';

describe('CatalogFeatureBrowse', () => {
  async function open(url: string) {
    await TestBed.configureTestingModule({
      imports: [CatalogFeatureBrowse],
      providers: [provideRouter([{ path: 'stay', component: CatalogFeatureBrowse }])],
    }).compileComponents();
    const harness = await RouterTestingHarness.create();
    await harness.navigateByUrl(url, CatalogFeatureBrowse);
    harness.detectChanges();
    const el = harness.routeNativeElement as HTMLElement;
    return { el, harness, text: () => el.textContent?.replace(/\s+/g, ' ') ?? '' };
  }

  it('renders the Rooms & suites page with the design sample search', async () => {
    const { el, text } = await open('/stay');
    expect(text()).toContain('Stay / Rooms & suites');
    expect(text()).toContain('A space that feels like yours.');
    expect(text()).toContain('Thoughtfully designed retreats, a little closer to the ocean.');
    expect(text()).toContain('20 Nov — 23 Nov 2026');
    expect(text()).toContain('2 adults · 1 room');
    expect(text()).toContain('Ocean view');
    expect(text()).toContain('Price: any');
    expect(text()).toContain('Update search');
    expect(el.querySelectorAll('lib-room-listing-card')).toHaveLength(3);
    expect(text()).toContain('The Pool Villa');
    expect(text()).toContain('110 m² · 2 beds · Private pool');
  });

  it('reflects the search query params', async () => {
    const { text } = await open('/stay?checkIn=2026-12-01&checkOut=2026-12-04&adults=1&rooms=2');
    expect(text()).toContain('1 Dec — 4 Dec 2026');
    expect(text()).toContain('1 adult · 2 rooms');
  });

  it('tracks rooms selected for comparison', async () => {
    const { el, harness, text } = await open('/stay');
    expect(text()).toContain('2 rooms selected / Find your perfect fit');

    const pool = el.querySelector('button[aria-label="Compare The Pool Villa"]') as HTMLButtonElement;
    pool.click();
    harness.detectChanges();
    expect(text()).toContain('3 rooms selected');

    for (const name of ['The Ocean Suite', 'The Garden Retreat']) {
      (el.querySelector(`button[aria-label="Compare ${name}"]`) as HTMLButtonElement).click();
      harness.detectChanges();
    }
    expect(text()).toContain('1 room selected');
    const compare = [...el.querySelectorAll('button')].find((b) => b.textContent?.includes('Compare rooms'));
    expect(compare?.disabled).toBe(true);
  });
});
