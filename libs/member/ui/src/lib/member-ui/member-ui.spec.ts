import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MemberUi } from './member-ui';

describe('MemberUi', () => {
  let component: MemberUi;
  let fixture: ComponentFixture<MemberUi>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MemberUi],
    }).compileComponents();

    fixture = TestBed.createComponent(MemberUi);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
