import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MemberDataAccess } from './member-data-access';

describe('MemberDataAccess', () => {
  let component: MemberDataAccess;
  let fixture: ComponentFixture<MemberDataAccess>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MemberDataAccess],
    }).compileComponents();

    fixture = TestBed.createComponent(MemberDataAccess);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
