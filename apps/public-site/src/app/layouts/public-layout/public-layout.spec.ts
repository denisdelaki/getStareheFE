import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { PublicLayout } from './public-layout';

describe('PublicLayout', () => {
  let component: PublicLayout;
  let fixture: ComponentFixture<PublicLayout>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PublicLayout],
      providers: [provideRouter([{ path: 'stay', children: [] }])],
    }).compileComponents();

    fixture = TestBed.createComponent(PublicLayout);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should compute dynamic current year', () => {
    const expectedYear = new Date().getFullYear();
    expect(component.currentYear).toBe(expectedYear);

    fixture.detectChanges();
    const footerText = fixture.nativeElement.querySelector('footer').textContent;
    expect(footerText).toContain(`© ${expectedYear} Starehe House`);
  });

  it('should render header with starehe wordmark and HOUSE · DIANI sub-label', () => {
    fixture.detectChanges();
    const header = fixture.nativeElement.querySelector('header');
    expect(header).toBeTruthy();
    expect(header.textContent).toContain('starehe');
    expect(header.textContent).toContain('HOUSE · DIANI');
  });

  it('should render primary navigation with all required links', () => {
    fixture.detectChanges();
    const nav = fixture.nativeElement.querySelector('nav[aria-label="Primary"]');
    expect(nav).toBeTruthy();
    expect(nav.textContent).toContain('Our story');
    expect(nav.textContent).toContain('Stay');
    expect(nav.textContent).toContain('Dine');
    expect(nav.textContent).toContain('Experiences');
    expect(nav.textContent).toContain('Gallery');
  });

  it('labels the concierge launcher per page', async () => {
    fixture.detectChanges();
    const launcher = () =>
      (fixture.nativeElement as HTMLElement).querySelector('lib-chatbot-feature-widget button');
    expect(launcher()?.getAttribute('aria-label')).toBe('Ask your concierge');

    await TestBed.inject(Router).navigateByUrl('/stay');
    fixture.detectChanges();
    expect(launcher()?.getAttribute('aria-label')).toBe('Concierge');
  });
});
