import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { MinimalLayout } from './minimal-layout';

describe('MinimalLayout', () => {
  let component: MinimalLayout;
  let fixture: ComponentFixture<MinimalLayout>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MinimalLayout],
      providers: [provideRouter([])],
    }).compileComponents();

    fixture = TestBed.createComponent(MinimalLayout);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
