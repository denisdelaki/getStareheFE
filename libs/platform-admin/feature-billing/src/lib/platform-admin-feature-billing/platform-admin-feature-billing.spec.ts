import { ComponentFixture, TestBed } from '@angular/core/testing';
import { PlatformAdminFeatureBilling } from './platform-admin-feature-billing';

describe('PlatformAdminFeatureBilling', () => {
  let component: PlatformAdminFeatureBilling;
  let fixture: ComponentFixture<PlatformAdminFeatureBilling>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PlatformAdminFeatureBilling],
    }).compileComponents();

    fixture = TestBed.createComponent(PlatformAdminFeatureBilling);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
