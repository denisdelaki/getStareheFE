import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DiningFeatureMenu } from './dining-feature-menu';

describe('DiningFeatureMenu', () => {
  let component: DiningFeatureMenu;
  let fixture: ComponentFixture<DiningFeatureMenu>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DiningFeatureMenu],
    }).compileComponents();

    fixture = TestBed.createComponent(DiningFeatureMenu);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
