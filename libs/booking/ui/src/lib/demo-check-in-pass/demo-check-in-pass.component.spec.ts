import { TestBed } from '@angular/core/testing';
import { DemoCheckInPassComponent } from './demo-check-in-pass.component';

async function render(value: string): Promise<HTMLElement> {
  await TestBed.configureTestingModule({ imports: [DemoCheckInPassComponent] }).compileComponents();
  const fixture = TestBed.createComponent(DemoCheckInPassComponent);
  fixture.componentRef.setInput('value', value);
  fixture.detectChanges();
  return fixture.nativeElement as HTMLElement;
}

describe('DemoCheckInPassComponent', () => {
  it('is labelled as a demo pass for the booking', async () => {
    const el = await render('SH-2026-0482');
    expect(el.textContent).toContain('Demo check-in pass');
    expect(el.querySelector('svg')?.getAttribute('aria-label')).toBe(
      'Demo check-in pass for booking SH-2026-0482'
    );
  });

  it('draws a deterministic pattern for the same value', async () => {
    const a = await render('SH-2026-0482');
    const first = a.querySelector('svg')?.innerHTML;
    TestBed.resetTestingModule();
    const b = await render('SH-2026-0482');
    expect(b.querySelector('svg')?.innerHTML).toBe(first);
    expect(b.querySelectorAll('rect').length).toBeGreaterThan(60);
  });
});
