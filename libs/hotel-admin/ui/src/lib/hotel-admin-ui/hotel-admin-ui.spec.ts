import { TestBed } from '@angular/core/testing';
import { HotelAdminUi } from './hotel-admin-ui';
import { KpiCardComponent } from '../kpi-card.component';
import { BarChartComponent } from '../bar-chart.component';
import { SegmentedTabsComponent } from '../segmented-tabs.component';
import { ActivityFeedComponent } from '../activity-feed.component';
import { StatusBadgeComponent } from '../status-badge.component';

describe('HotelAdminUi Primitives', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        HotelAdminUi,
        KpiCardComponent,
        BarChartComponent,
        SegmentedTabsComponent,
        ActivityFeedComponent,
        StatusBadgeComponent,
      ],
    }).compileComponents();
  });

  it('creates KpiCardComponent with delta', () => {
    const fixture = TestBed.createComponent(KpiCardComponent);
    fixture.componentRef.setInput('label', 'OCCUPANCY');
    fixture.componentRef.setInput('value', '84%');
    fixture.componentRef.setInput('delta', '↑ 6.2% vs last month');
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('OCCUPANCY');
    expect(fixture.nativeElement.textContent).toContain('84%');
    expect(fixture.nativeElement.textContent).toContain('↑ 6.2% vs last month');
  });

  it('creates BarChartComponent with normalized bars', () => {
    const fixture = TestBed.createComponent(BarChartComponent);
    fixture.componentRef.setInput('title', 'Revenue, with perspective.');
    fixture.componentRef.setInput('subtitle', 'LAST 7 DAYS / KES 2.84M');
    fixture.componentRef.setInput('data', [
      { day: 'Sat', amount: 260000 },
      { day: 'Fri', amount: 480000, isCurrent: true },
    ]);
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Revenue, with perspective.');
    expect(fixture.nativeElement.textContent).toContain('Sat');
    expect(fixture.nativeElement.textContent).toContain('Fri');
  });

  it('creates SegmentedTabsComponent and emits tab change', () => {
    const fixture = TestBed.createComponent(SegmentedTabsComponent);
    fixture.componentRef.setInput('tabs', [
      { id: 'all', label: 'All' },
      { id: 'active', label: 'Active', count: 5 },
    ]);
    fixture.componentRef.setInput('activeTab', 'all');
    let emitted = '';
    fixture.componentInstance.tabChange.subscribe((tab: string) => (emitted = tab));
    fixture.detectChanges();

    fixture.componentInstance.selectTab('active');
    expect(emitted).toBe('active');
  });

  it('creates ActivityFeedComponent with items', () => {
    const fixture = TestBed.createComponent(ActivityFeedComponent);
    fixture.componentRef.setInput('items', [
      { title: 'Check-in completed', subtitle: 'Daniel Kariuki · Ocean Suite' },
    ]);
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Check-in completed');
    expect(fixture.nativeElement.textContent).toContain('Daniel Kariuki');
  });

  it('creates StatusBadgeComponent with correct dot indicator', () => {
    const fixture = TestBed.createComponent(StatusBadgeComponent);
    fixture.componentRef.setInput('status', 'Confirmed');
    fixture.detectChanges();
    expect(fixture.componentInstance.showDot()).toBe(true);
    expect(fixture.nativeElement.textContent).toContain('Confirmed');
  });
});
