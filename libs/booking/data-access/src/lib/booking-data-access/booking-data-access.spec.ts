import { ComponentFixture, TestBed } from '@angular/core/testing';
import { BookingDataAccess } from './booking-data-access';

describe('BookingDataAccess', () => {
  let component: BookingDataAccess;
  let fixture: ComponentFixture<BookingDataAccess>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [BookingDataAccess],
    }).compileComponents();

    fixture = TestBed.createComponent(BookingDataAccess);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
