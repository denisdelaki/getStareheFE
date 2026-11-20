import { ComponentFixture, TestBed } from '@angular/core/testing';
import { PlatformAdminDataAccess } from './platform-admin-data-access';

describe('PlatformAdminDataAccess', () => {
  let component: PlatformAdminDataAccess;
  let fixture: ComponentFixture<PlatformAdminDataAccess>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PlatformAdminDataAccess],
    }).compileComponents();

    fixture = TestBed.createComponent(PlatformAdminDataAccess);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
