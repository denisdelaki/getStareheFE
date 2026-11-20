import { ComponentFixture, TestBed } from '@angular/core/testing';
import { PlatformAdminFeatureSystemSettings } from './platform-admin-feature-system-settings';

describe('PlatformAdminFeatureSystemSettings', () => {
  let component: PlatformAdminFeatureSystemSettings;
  let fixture: ComponentFixture<PlatformAdminFeatureSystemSettings>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PlatformAdminFeatureSystemSettings],
    }).compileComponents();

    fixture = TestBed.createComponent(PlatformAdminFeatureSystemSettings);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
