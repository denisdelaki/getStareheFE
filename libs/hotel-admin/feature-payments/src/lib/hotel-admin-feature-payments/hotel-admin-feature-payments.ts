import {
  ChangeDetectionStrategy,
  Component,
  OnInit,
  computed,
  effect,
  inject,
  signal,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AdminDataService } from '@org/hotel-admin-data-access';
import { KpiCardComponent, StatusBadgeComponent } from '@org/hotel-admin-ui';
import type { PaymentsSummary, TransactionRecord } from '@org/shared-types';

function formatCurrencyCompact(amountMajor: number, currency: string): string {
  const abs = Math.abs(amountMajor);
  if (abs >= 1_000_000) {
    return `${currency} ${(amountMajor / 1_000_000).toFixed(2)}M`;
  }
  return `${currency} ${Math.round(amountMajor).toLocaleString()}`;
}

function escapeCsvCell(value: unknown): string {
  const str = String(value ?? '');
  if (str.includes(',') || str.includes('"') || str.includes('\n')) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

@Component({
  selector: 'lib-hotel-admin-feature-payments',
  standalone: true,
  imports: [CommonModule, FormsModule, KpiCardComponent, StatusBadgeComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './hotel-admin-feature-payments.html',
  styleUrl: './hotel-admin-feature-payments.css',
})
export class HotelAdminFeaturePayments implements OnInit {
  private readonly adminData = inject(AdminDataService);
  private lastLoadedTenantId: string | null = null;

  readonly searchQuery = signal<string>('');
  readonly selectedStatus = signal<string>('all');
  readonly refundModalTx = signal<TransactionRecord | null>(null);
  readonly refundReason = signal<string>('');
  readonly refundSubmitting = signal<boolean>(false);
  readonly refundError = signal<string | null>(null);

  readonly transactions = this.adminData.transactions;
  readonly paymentsSummary = this.adminData.paymentsSummary;
  readonly isLoading = this.adminData.paymentsLoading;
  readonly errorMessage = this.adminData.paymentsError;

  readonly currentPeriodLabel = new Date().toLocaleDateString('en-US', {
    month: 'long',
    year: 'numeric',
  });

  readonly effectiveSummary = computed<PaymentsSummary>(() => {
    const serverSummary = this.paymentsSummary();
    const list = this.transactions();

    if (serverSummary.totalCount > 0 || list.length === 0) {
      return serverSummary;
    }

    const currency = list[0]?.currency || serverSummary.currency || 'KES';
    const paid = list.filter((t) => t.status === 'Paid');
    const pending = list.filter((t) => t.status === 'Pending');
    const refunded = list.filter((t) => t.status === 'Refunded');
    const failed = list.filter((t) => t.status === 'Failed');
    const settled = paid.length + refunded.length + failed.length;

    return {
      currency,
      collectedMinor: Math.round(paid.reduce((sum, t) => sum + (t.amount || 0), 0) * 100),
      succeededCount: paid.length,
      pendingMinor: Math.round(pending.reduce((sum, t) => sum + (t.amount || 0), 0) * 100),
      pendingCount: pending.length,
      refundedMinor: Math.round(refunded.reduce((sum, t) => sum + (t.amount || 0), 0) * 100),
      refundedCount: refunded.length,
      failedCount: failed.length,
      totalCount: list.length,
      successRate:
        settled > 0 ? Math.round(((paid.length + refunded.length) / settled) * 1000) / 10 : 0,
    };
  });

  readonly currency = computed(() => this.effectiveSummary().currency || 'KES');

  readonly kpis = computed(() => {
    const s = this.effectiveSummary();
    const ccy = s.currency || 'KES';
    const settledAttempts = s.succeededCount + s.refundedCount + s.failedCount;

    return [
      {
        label: 'COLLECTED',
        value: formatCurrencyCompact(s.collectedMinor / 100, ccy),
        sublabel: `${s.succeededCount} settled transaction${s.succeededCount === 1 ? '' : 's'}`,
        positive: true,
      },
      {
        label: 'PENDING',
        value: formatCurrencyCompact(s.pendingMinor / 100, ccy),
        sublabel: `${s.pendingCount} awaiting settlement`,
        positive: s.pendingCount === 0,
      },
      {
        label: 'REFUNDS',
        value: formatCurrencyCompact(s.refundedMinor / 100, ccy),
        sublabel: `${s.refundedCount} processed`,
        positive: s.refundedCount === 0,
      },
      {
        label: 'SUCCESS RATE',
        value: settledAttempts > 0 ? `${s.successRate.toFixed(1)}%` : '—',
        sublabel:
          s.totalCount > 0
            ? `${s.failedCount} failed · ${s.totalCount} total`
            : 'No transactions recorded yet',
        positive: s.failedCount === 0,
      },
    ];
  });

  readonly filteredTransactions = computed(() => {
    let list = this.transactions();
    const st = this.selectedStatus().toLowerCase();
    if (st !== 'all') {
      list = list.filter((t) => t.status.toLowerCase() === st);
    }
    const q = this.searchQuery().toLowerCase().trim();
    if (q) {
      list = list.filter(
        (t) =>
          (t.id || '').toLowerCase().includes(q) ||
          (t.reference || '').toLowerCase().includes(q) ||
          (t.guestName || '').toLowerCase().includes(q) ||
          (t.method || '').toLowerCase().includes(q) ||
          (t.methodDisplay || '').toLowerCase().includes(q) ||
          (t.description || '').toLowerCase().includes(q),
      );
    }
    return list;
  });

  constructor() {
    effect(() => {
      const tid = this.adminData.tenantId();
      if (tid && tid !== this.lastLoadedTenantId) {
        this.lastLoadedTenantId = tid;
        this.adminData.loadPayments().catch(() => {});
      }
    });
  }

  ngOnInit(): void {
    this.refreshPayments();
  }

  refreshPayments(): void {
    this.lastLoadedTenantId = this.adminData.tenantId();
    this.adminData.loadPayments().catch(() => {});
  }

  openRefundModal(tx: TransactionRecord): void {
    this.refundError.set(null);
    this.refundReason.set('');
    this.refundModalTx.set(tx);
  }

  closeRefundModal(): void {
    if (this.refundSubmitting()) return;
    this.refundError.set(null);
    this.refundReason.set('');
    this.refundModalTx.set(null);
  }

  async processRefund(): Promise<void> {
    const tx = this.refundModalTx();
    const reason = this.refundReason().trim();
    if (!tx || tx.status !== 'Paid') return;
    if (!reason) {
      this.refundError.set('Please enter a refund reason.');
      return;
    }

    this.refundSubmitting.set(true);
    this.refundError.set(null);
    try {
      await this.adminData.approveRefund(tx.id, reason);
      this.refundSubmitting.set(false);
      this.closeRefundModal();
    } catch (err: any) {
      const msg =
        err?.body?.error?.message ||
        err?.message ||
        'Failed to issue refund. Please try again.';
      this.refundError.set(msg);
      this.refundSubmitting.set(false);
    }
  }

  exportCsv(): void {
    const rowsData = this.filteredTransactions();
    if (rowsData.length === 0) return;

    const headers = [
      'Transaction Reference',
      'Guest',
      'Description',
      'Method',
      'Currency',
      'Amount',
      'Status',
      'Date',
    ];
    const rows = rowsData.map((t) =>
      [
        t.reference || t.id,
        t.guestName,
        t.description || '',
        t.methodDisplay || t.method,
        t.currency || this.currency(),
        t.amount,
        t.status,
        t.date,
      ].map(escapeCsvCell),
    );
    const csvContent = [headers.map(escapeCsvCell).join(','), ...rows.map((e) => e.join(','))].join(
      '\n',
    );
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `payments_export_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }
}
