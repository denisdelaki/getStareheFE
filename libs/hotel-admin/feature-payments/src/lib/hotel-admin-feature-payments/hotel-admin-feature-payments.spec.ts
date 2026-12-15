import { signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AdminDataService } from '@org/hotel-admin-data-access';
import type { PaymentsSummary, TransactionRecord } from '@org/shared-types';
import { HotelAdminFeaturePayments } from './hotel-admin-feature-payments';

describe('HotelAdminFeaturePayments', () => {
  let component: HotelAdminFeaturePayments;
  let fixture: ComponentFixture<HotelAdminFeaturePayments>;

  const mockTransactions = signal<TransactionRecord[]>([
    {
      id: '11111111-1111-1111-1111-111111111111',
      reference: 'PAY-TENANTA-001',
      tenantId: 'tenant-a' as any,
      date: '15 Dec 2026',
      guestName: 'Wanjiku Kamau',
      method: 'M-Pesa',
      methodDisplay: 'M-Pesa',
      amount: 45000,
      currency: 'KES',
      status: 'Paid',
      description: 'Ocean Suite · SH-2026-001',
    },
    {
      id: '22222222-2222-2222-2222-222222222222',
      reference: 'PAY-TENANTA-002',
      tenantId: 'tenant-a' as any,
      date: '15 Dec 2026',
      guestName: 'David Otieno',
      method: 'Card',
      methodDisplay: 'Card',
      amount: 12000,
      currency: 'KES',
      status: 'Pending',
      description: 'Dining #104 (Dine In)',
    },
  ]);

  const mockSummary = signal<PaymentsSummary>({
    currency: 'KES',
    collectedMinor: 4500000,
    succeededCount: 1,
    pendingMinor: 1200000,
    pendingCount: 1,
    refundedMinor: 0,
    refundedCount: 0,
    failedCount: 0,
    totalCount: 2,
    successRate: 100,
  });

  const mockAdminData = {
    tenantId: signal('tenant-a'),
    transactions: mockTransactions.asReadonly(),
    paymentsSummary: mockSummary.asReadonly(),
    paymentsLoading: signal(false).asReadonly(),
    paymentsError: signal<string | null>(null).asReadonly(),
    loadPayments: jest.fn().mockResolvedValue(undefined),
    approveRefund: jest.fn().mockImplementation(async (id: string, reason: string) => {
      const updated: TransactionRecord = {
        ...mockTransactions()[0],
        id,
        status: 'Refunded',
        refundReason: reason,
      };
      mockTransactions.update((list) => list.map((item) => (item.id === id ? updated : item)));
      return updated;
    }),
  };

  beforeEach(async () => {
    jest.clearAllMocks();

    await TestBed.configureTestingModule({
      imports: [HotelAdminFeaturePayments],
      providers: [{ provide: AdminDataService, useValue: mockAdminData }],
    }).compileComponents();

    fixture = TestBed.createComponent(HotelAdminFeaturePayments);
    component = fixture.componentInstance;
    fixture.detectChanges();
    await fixture.whenStable();
  });

  it('loads tenant payments from API and computes live KPIs without hardcoded figures', () => {
    expect(component).toBeTruthy();
    expect(mockAdminData.loadPayments).toHaveBeenCalled();

    const kpis = component.kpis();
    expect(kpis).toHaveLength(4);
    expect(kpis[0].value).toBe('KES 45,000');
    expect(kpis[1].value).toBe('KES 12,000');
    expect(kpis[2].value).toBe('KES 0');
    expect(kpis[3].value).toBe('100.0%');
  });

  it('filters transactions by search query and status', () => {
    component.searchQuery.set('Wanjiku');
    expect(component.filteredTransactions()).toHaveLength(1);
    expect(component.filteredTransactions()[0].reference).toBe('PAY-TENANTA-001');

    component.searchQuery.set('');
    component.selectedStatus.set('pending');
    expect(component.filteredTransactions()).toHaveLength(1);
    expect(component.filteredTransactions()[0].guestName).toBe('David Otieno');
  });

  it('submits refund via API and closes modal', async () => {
    const tx = component.transactions()[0];
    component.openRefundModal(tx);
    expect(component.refundModalTx()).toEqual(tx);
    expect(component.refundReason()).toBe('');

    component.refundReason.set('Guest cancelled booking');
    await component.processRefund();

    expect(mockAdminData.approveRefund).toHaveBeenCalledWith(tx.id, 'Guest cancelled booking');
    expect(component.refundModalTx()).toBeNull();
  });
});
