import { ComponentFixture, TestBed } from '@angular/core/testing';
import { PlatformAdminUi } from './platform-admin-ui';

describe('PlatformAdminUi', () => {
  let component: PlatformAdminUi;
  let fixture: ComponentFixture<PlatformAdminUi>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PlatformAdminUi],
    }).compileComponents();

    fixture = TestBed.createComponent(PlatformAdminUi);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
