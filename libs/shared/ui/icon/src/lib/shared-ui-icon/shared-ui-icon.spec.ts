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
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
