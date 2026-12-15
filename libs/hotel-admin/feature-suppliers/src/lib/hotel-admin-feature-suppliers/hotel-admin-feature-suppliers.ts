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
import { KpiCardComponent } from '@org/hotel-admin-ui';

@Component({
  selector: 'lib-hotel-admin-feature-suppliers',
  standalone: true,
  imports: [CommonModule, FormsModule, KpiCardComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './hotel-admin-feature-suppliers.html',
  styleUrl: './hotel-admin-feature-suppliers.css',
})
export class HotelAdminFeatureSuppliers {
  private readonly adminData = inject(AdminDataService);

  readonly suppliers = this.adminData.suppliers;
  readonly inventory = this.adminData.inventory;

  readonly supplierCategoryCount = computed(() => {
    const cats = new Set(
      this.suppliers()
        .map((s) => (s.category || '').trim().toLowerCase())
        .filter(Boolean),
    );
    return cats.size;
  });

  readonly openPoCount = computed(
    () => this.suppliers().filter((s) => Boolean(s.openPoId) && s.openPoStatus !== 'Delivered').length,
  );

  readonly pendingPoCount = computed(
    () => this.suppliers().filter((s) => s.openPoStatus === 'Pending').length,
  );

  readonly lowStockCount = computed(
    () => this.inventory().filter((i) => (i.status || '').toLowerCase().includes('low')).length,
  );

  // Purchase Order Form state
  readonly showPurchaseOrderModal = signal<boolean>(false);
  readonly selectedSupplierId = signal<string>('');
  readonly poDescription = signal<string>('');
  readonly poCategory = signal<string>('');
  readonly poAmount = signal<number>(0);
  readonly poExpectedDelivery = signal<string>('');
  readonly poFeedback = signal<string | null>(null);

  openPurchaseOrderModal(): void {
    const list = this.suppliers();
    const first = list[0];
    const nextWeek = new Date(Date.now() + 7 * 86400000).toISOString().slice(0, 10);
    this.selectedSupplierId.set(first ? first.id : '');
    this.poCategory.set(first ? first.category : '');
    this.poDescription.set('');
    this.poAmount.set(0);
    this.poExpectedDelivery.set(nextWeek);
    this.showPurchaseOrderModal.set(true);
  }

  closePurchaseOrderModal(): void {
    this.showPurchaseOrderModal.set(false);
  }

  onSupplierSelect(supplierId: string): void {
    this.selectedSupplierId.set(supplierId);
    const supplier = this.suppliers().find((s) => s.id === supplierId);
    if (supplier) {
      this.poCategory.set(supplier.category);
    }
  }

  submitPurchaseOrder(): void {
    const sId = this.selectedSupplierId();
    if (!sId) return;

    this.adminData.createPurchaseOrder({
      supplierId: sId,
      description: this.poDescription().trim() || 'Inventory restocking',
      category: this.poCategory(),
      amount: Number(this.poAmount()) || 0,
      expectedDelivery: this.poExpectedDelivery(),
    });

    this.closePurchaseOrderModal();
    this.poFeedback.set('Purchase order successfully created and logged.');
    setTimeout(() => this.poFeedback.set(null), 4000);
  }
}
