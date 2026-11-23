import {
  ChangeDetectionStrategy,
  Component,
  inject,
  signal,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';

@Component({
  selector: 'lib-payments-feature-payment-status',
  standalone: true,
  imports: [CommonModule, RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './payments-feature-payment-status.html',
  styleUrl: './payments-feature-payment-status.css',
})
export class PaymentsFeaturePaymentStatus {
  private readonly router = inject(Router);

  readonly holdMinutes = signal<number>(14);
  readonly holdSeconds = signal<number>(32);

  tryAgain(): void {
    this.router.navigate(['/booking/checkout']);
  }

  useMpesa(): void {
    this.router.navigate(['/booking/checkout'], {
      queryParams: { method: 'mpesa' },
    });
  }
}
