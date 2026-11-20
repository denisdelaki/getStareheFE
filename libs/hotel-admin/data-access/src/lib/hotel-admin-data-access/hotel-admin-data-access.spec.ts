import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HotelAdminDataAccess } from './hotel-admin-data-access';

describe('HotelAdminDataAccess', () => {
  let component: HotelAdminDataAccess;
  let fixture: ComponentFixture<HotelAdminDataAccess>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [HotelAdminDataAccess],
    }).compileComponents();

    fixture = TestBed.createComponent(HotelAdminDataAccess);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
