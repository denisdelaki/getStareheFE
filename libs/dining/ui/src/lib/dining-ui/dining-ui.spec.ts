import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DiningUi } from './dining-ui';

describe('DiningUi', () => {
  let component: DiningUi;
  let fixture: ComponentFixture<DiningUi>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DiningUi],
    }).compileComponents();

    fixture = TestBed.createComponent(DiningUi);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
