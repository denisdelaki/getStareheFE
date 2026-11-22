import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MemberStoreService } from '@org/member-data-access';
import { formatMoney } from '@org/shared-util';
import { TenantConfigService } from '@org/shared-tenant';

@Component({
  selector: 'lib-member-feature-payments',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './member-feature-payments.html',
  styleUrl: './member-feature-payments.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MemberFeaturePayments {
  private readonly memberStore = inject(MemberStoreService);
  private readonly tenantConfigService = inject(TenantConfigService);

  readonly tenant = this.tenantConfigService.tenant;
  readonly invoices = this.memberStore.invoices;
  readonly paymentMethods = this.memberStore.paymentMethods;

  downloadInvoice(invoice: { description: string }): void {
    alert(`Downloading PDF receipt for "${invoice.description}".`);
  }

  addMethod(): void {
    alert('Secure payment gateway modal will open to save a new payment method.');
  }

  formatPrice(amount: number): string {
    return formatMoney(amount, this.tenant().currency, this.tenant().locale);
  }
}
