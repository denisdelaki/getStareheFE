import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SharedUiSkeleton } from './shared-ui-skeleton';

describe('SharedUiSkeleton', () => {
  let component: SharedUiSkeleton;
  let fixture: ComponentFixture<SharedUiSkeleton>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SharedUiSkeleton],
    }).compileComponents();

    fixture = TestBed.createComponent(SharedUiSkeleton);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
