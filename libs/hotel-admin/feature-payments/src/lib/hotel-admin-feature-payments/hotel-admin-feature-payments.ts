import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  signal,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AdminDataService } from '@org/hotel-admin-data-access';
import { KpiCardComponent, StatusBadgeComponent } from '@org/hotel-admin-ui';
import type { TransactionRecord } from '@org/shared-types';

@Component({
  selector: 'lib-hotel-admin-feature-payments',
  standalone: true,
  imports: [CommonModule, FormsModule, KpiCardComponent, StatusBadgeComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './hotel-admin-feature-payments.html',
  styleUrl: './hotel-admin-feature-payments.css',
})
export class HotelAdminFeaturePayments {
  private readonly adminData = inject(AdminDataService);

  readonly searchQuery = signal<string>('');
  readonly selectedStatus = signal<string>('all');
  readonly refundModalTx = signal<TransactionRecord | null>(null);
  readonly refundReason = signal<string>('Guest request · Change of plans');

  readonly transactions = this.adminData.transactions;

  readonly kpis = computed(() => {
    return [
      { label: 'COLLECTED', value: 'KES 8.62M', delta: '↑ 14.2% vs last month', positive: true },
      { label: 'PENDING', value: 'KES 428k', sublabel: '3 awaiting settlement', positive: true },
      { label: 'REFUNDS', value: 'KES 24,400', sublabel: '2 processed this month', positive: false },
      { label: 'SUCCESS RATE', value: '98.6%', delta: '↑ 0.4% vs last month', positive: true },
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
          (t.guestName || '').toLowerCase().includes(q) ||
          (t.method || '').toLowerCase().includes(q) ||
          (t.description || '').toLowerCase().includes(q),
      );
    }
    return list;
  });

  openRefundModal(tx: TransactionRecord): void {
    this.refundModalTx.set(tx);
  }

  closeRefundModal(): void {
    this.refundModalTx.set(null);
  }

  processRefund(): void {
    const tx = this.refundModalTx();
    if (tx) {
      this.adminData.approveRefund(tx.id, this.refundReason());
      this.closeRefundModal();
    }
  }

  exportCsv(): void {
    const headers = ['Transaction ID', 'Guest', 'Description', 'Method', 'Amount', 'Status', 'Date'];
    const rows = this.filteredTransactions().map((t) => [
      t.id,
      t.guestName,
      t.description,
      t.method,
      t.amount,
      t.status,
      t.date,
    ]);
    const csvContent =
      'data:text/csv;charset=utf-8,' +
      [headers.join(','), ...rows.map((e) => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `payments_export_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }
}
