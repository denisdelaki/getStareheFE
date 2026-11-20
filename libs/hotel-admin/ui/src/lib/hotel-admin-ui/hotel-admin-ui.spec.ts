import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HotelAdminUi } from './hotel-admin-ui';

describe('HotelAdminUi', () => {
  let component: HotelAdminUi;
  let fixture: ComponentFixture<HotelAdminUi>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [HotelAdminUi],
    }).compileComponents();

    fixture = TestBed.createComponent(HotelAdminUi);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
