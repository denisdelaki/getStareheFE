import {
  ChangeDetectionStrategy,
  Component,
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

  // Purchase Order Form state
  readonly showPurchaseOrderModal = signal<boolean>(false);
  readonly selectedSupplierId = signal<string>('');
  readonly poDescription = signal<string>('');
  readonly poCategory = signal<string>('Produce');
  readonly poAmount = signal<number>(45000);
  readonly poExpectedDelivery = signal<string>('2026-11-25');
  readonly poFeedback = signal<string | null>(null);

  openPurchaseOrderModal(): void {
    const list = this.suppliers();
    const first = list[0];
    this.selectedSupplierId.set(first ? first.id : '');
    this.poCategory.set(first ? first.category : 'Produce');
    this.poDescription.set('');
    this.poAmount.set(45000);
    this.poExpectedDelivery.set('2026-11-25');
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
