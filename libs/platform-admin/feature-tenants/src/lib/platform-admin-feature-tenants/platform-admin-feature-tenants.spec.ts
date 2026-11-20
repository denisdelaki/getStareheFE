import { ComponentFixture, TestBed } from '@angular/core/testing';
import { PlatformAdminFeatureTenants } from './platform-admin-feature-tenants';

describe('PlatformAdminFeatureTenants', () => {
  let component: PlatformAdminFeatureTenants;
  let fixture: ComponentFixture<PlatformAdminFeatureTenants>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PlatformAdminFeatureTenants],
    }).compileComponents();

    fixture = TestBed.createComponent(PlatformAdminFeatureTenants);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
