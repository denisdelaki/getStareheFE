import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HotelAdminFeaturePayments } from './hotel-admin-feature-payments';
import { AdminDataService } from '@org/hotel-admin-data-access';

describe('HotelAdminFeaturePayments', () => {
  let component: HotelAdminFeaturePayments;
  let fixture: ComponentFixture<HotelAdminFeaturePayments>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [HotelAdminFeaturePayments],
      providers: [AdminDataService],
    }).compileComponents();

    fixture = TestBed.createComponent(HotelAdminFeaturePayments);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create and load payments transactions and KPIs', () => {
    expect(component).toBeTruthy();
    expect(component.kpis().length).toBe(4);
    expect(component.transactions().length).toBeGreaterThanOrEqual(4);
  });

  it('filters transactions by search query', () => {
    component.searchQuery.set('Amelia');
    expect(component.filteredTransactions().length).toBeGreaterThanOrEqual(1);
    expect(component.filteredTransactions().every((t) => t.guestName.includes('Amelia'))).toBe(true);
  });

  it('opens refund modal and processes refund', () => {
    const tx = component.transactions()[0];
    component.openRefundModal(tx);
    expect(component.refundModalTx()).toEqual(tx);

    component.processRefund();
    expect(component.refundModalTx()).toBeNull();
  });
});
