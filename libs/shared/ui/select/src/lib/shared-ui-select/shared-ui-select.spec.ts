import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SharedUiSelect } from './shared-ui-select';

describe('SharedUiSelect', () => {
  let component: SharedUiSelect;
  let fixture: ComponentFixture<SharedUiSelect>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SharedUiSelect],
    }).compileComponents();

    fixture = TestBed.createComponent(SharedUiSelect);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
