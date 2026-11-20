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

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
