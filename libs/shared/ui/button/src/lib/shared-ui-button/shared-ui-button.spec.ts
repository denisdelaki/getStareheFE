import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SharedUiButton } from './shared-ui-button';

describe('SharedUiButton', () => {
  let component: SharedUiButton;
  let fixture: ComponentFixture<SharedUiButton>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SharedUiButton],
    }).compileComponents();

    fixture = TestBed.createComponent(SharedUiButton);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create with default primary variant', () => {
    expect(component).toBeTruthy();
    expect(component.variant()).toBe('primary');
    fixture.detectChanges();
    expect(fixture.nativeElement.classList.contains('bg-ink')).toBe(true);
  });

  it('should apply secondary variant styling', () => {
    fixture.componentRef.setInput('variant', 'secondary');
    fixture.detectChanges();
    expect(fixture.nativeElement.classList.contains('bg-surface')).toBe(true);
    expect(fixture.nativeElement.classList.contains('border-border')).toBe(true);
  });

  it('should render trailing icon when specified', () => {
    fixture.componentRef.setInput('trailingIcon', 'arrow-right');
    fixture.detectChanges();
    const icon = fixture.nativeElement.querySelector('lib-shared-ui-icon');
    expect(icon).toBeTruthy();
  });
});
