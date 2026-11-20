import { ComponentFixture, TestBed } from '@angular/core/testing';
import { PlatformAdminFeatureSubscriptions } from './platform-admin-feature-subscriptions';

describe('PlatformAdminFeatureSubscriptions', () => {
  let component: PlatformAdminFeatureSubscriptions;
  let fixture: ComponentFixture<PlatformAdminFeatureSubscriptions>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PlatformAdminFeatureSubscriptions],
    }).compileComponents();

    fixture = TestBed.createComponent(PlatformAdminFeatureSubscriptions);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
