import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MemberStoreService } from '@org/member-data-access';
import { StatusStepperComponent, StepItem } from '@org/member-ui';
import { formatMoney } from '@org/shared-util';
import { TenantConfigService } from '@org/shared-tenant';

@Component({
  selector: 'lib-member-feature-orders',
  standalone: true,
  imports: [CommonModule, StatusStepperComponent],
  templateUrl: './member-feature-orders.html',
  styleUrl: './member-feature-orders.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MemberFeatureOrders {
  private readonly memberStore = inject(MemberStoreService);
  private readonly tenantConfigService = inject(TenantConfigService);

  readonly tenant = this.tenantConfigService.tenant;
  readonly activeOrder = this.memberStore.activeOrder;
  readonly pastOrders = this.memberStore.pastOrders;
  readonly trackingModalOpen = signal(false);

  readonly activeOrderSteps = computed<readonly StepItem[]>(() => {
    const order = this.activeOrder();
    const currentStep = order?.statusStep ?? 2;
    return [
      {
        id: 'step_received',
        label: 'Received',
        completed: currentStep > 1,
        current: currentStep === 1,
      },
      {
        id: 'step_preparing',
        label: 'Preparing',
        completed: currentStep > 2,
        current: currentStep === 2,
      },
      {
        id: 'step_on_way',
        label: 'On the way',
        completed: currentStep > 3,
        current: currentStep === 3,
      },
      {
        id: 'step_delivered',
        label: 'Delivered',
        completed: currentStep >= 4,
        current: currentStep === 4,
      },
    ];
  });

  trackOrder(): void {
    this.trackingModalOpen.set(true);
  }

  contactKitchen(): void {
    alert('Calling room dining concierge at extension 204. You can also chat using the concierge button.');
  }

  reorder(orderId: string): void {
    this.memberStore.reorderItem(orderId);
  }

  formatPrice(amount: number): string {
    return formatMoney(amount, this.tenant().currency, this.tenant().locale);
  }
}
