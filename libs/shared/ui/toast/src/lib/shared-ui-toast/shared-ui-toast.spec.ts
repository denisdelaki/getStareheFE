import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SharedUiToast } from './shared-ui-toast';

describe('SharedUiToast', () => {
  let component: SharedUiToast;
  let fixture: ComponentFixture<SharedUiToast>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SharedUiToast],
    }).compileComponents();

    fixture = TestBed.createComponent(SharedUiToast);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
