import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SharedUiTable } from './shared-ui-table';

describe('SharedUiTable', () => {
  let component: SharedUiTable;
  let fixture: ComponentFixture<SharedUiTable>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SharedUiTable],
    }).compileComponents();

    fixture = TestBed.createComponent(SharedUiTable);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
