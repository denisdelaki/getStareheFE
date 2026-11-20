import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SharedUiInput } from './shared-ui-input';

describe('SharedUiInput', () => {
  let component: SharedUiInput;
  let fixture: ComponentFixture<SharedUiInput>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SharedUiInput],
    }).compileComponents();

    fixture = TestBed.createComponent(SharedUiInput);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
