import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SharedUiModal } from './shared-ui-modal';

describe('SharedUiModal', () => {
  let component: SharedUiModal;
  let fixture: ComponentFixture<SharedUiModal>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SharedUiModal],
    }).compileComponents();

    fixture = TestBed.createComponent(SharedUiModal);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
