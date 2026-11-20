import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SharedUiDrawer } from './shared-ui-drawer';

describe('SharedUiDrawer', () => {
  let component: SharedUiDrawer;
  let fixture: ComponentFixture<SharedUiDrawer>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SharedUiDrawer],
    }).compileComponents();

    fixture = TestBed.createComponent(SharedUiDrawer);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
