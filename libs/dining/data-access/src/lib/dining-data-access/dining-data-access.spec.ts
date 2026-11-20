import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DiningDataAccess } from './dining-data-access';

describe('DiningDataAccess', () => {
  let component: DiningDataAccess;
  let fixture: ComponentFixture<DiningDataAccess>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DiningDataAccess],
    }).compileComponents();

    fixture = TestBed.createComponent(DiningDataAccess);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
