import { ComponentFixture, TestBed } from '@angular/core/testing';
import { BookingUi } from './booking-ui';

describe('BookingUi', () => {
  let component: BookingUi;
  let fixture: ComponentFixture<BookingUi>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [BookingUi],
    }).compileComponents();

    fixture = TestBed.createComponent(BookingUi);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
