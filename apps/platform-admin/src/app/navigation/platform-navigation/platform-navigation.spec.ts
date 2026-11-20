import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { PlatformNavigation } from './platform-navigation';

describe('PlatformNavigation', () => {
  let component: PlatformNavigation;
  let fixture: ComponentFixture<PlatformNavigation>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PlatformNavigation],
      providers: [provideRouter([])],
    }).compileComponents();

    fixture = TestBed.createComponent(PlatformNavigation);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
