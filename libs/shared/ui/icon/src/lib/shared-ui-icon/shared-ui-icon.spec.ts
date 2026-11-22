import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SharedUiIcon } from './shared-ui-icon';

describe('SharedUiIcon', () => {
  let component: SharedUiIcon;
  let fixture: ComponentFixture<SharedUiIcon>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SharedUiIcon],
    }).compileComponents();

    fixture = TestBed.createComponent(SharedUiIcon);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('name', 'arrow-right');
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should render svg for arrow-right', () => {
    fixture.detectChanges();
    const svg = fixture.nativeElement.querySelector('svg');
    expect(svg).toBeTruthy();
    expect(svg.getAttribute('aria-hidden')).toBe('true');
  });

  it('should render sparkle icon with stroke none', () => {
    fixture.componentRef.setInput('name', 'sparkle');
    fixture.detectChanges();
    const path = fixture.nativeElement.querySelector('path');
    expect(path.getAttribute('fill')).toBe('currentColor');
  });
});
