import { ComponentFixture, TestBed } from '@angular/core/testing';
import { PlatformAdminFeaturePlans } from './platform-admin-feature-plans';

describe('PlatformAdminFeaturePlans', () => {
  let component: PlatformAdminFeaturePlans;
  let fixture: ComponentFixture<PlatformAdminFeaturePlans>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PlatformAdminFeaturePlans],
    }).compileComponents();

    fixture = TestBed.createComponent(PlatformAdminFeaturePlans);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
