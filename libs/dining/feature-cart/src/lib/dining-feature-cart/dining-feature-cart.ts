import {
  ChangeDetectionStrategy,
  Component,
  inject,
  OnInit,
} from '@angular/core';
import { CommonModule, DecimalPipe } from '@angular/common';
import { Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { Title } from '@angular/platform-browser';
import { DiningCartStore } from '@org/dining-data-access';

@Component({
  selector: 'lib-dining-feature-cart',
  standalone: true,
  imports: [CommonModule, FormsModule, DecimalPipe],
  templateUrl: './dining-feature-cart.html',
  styleUrl: './dining-feature-cart.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DiningFeatureCart implements OnInit {
  readonly cartStore = inject(DiningCartStore);
  private readonly router = inject(Router);
  private readonly titleService = inject(Title);

  ngOnInit(): void {
    this.titleService.setTitle('Your Order · Starehe Dining | Diani Beach');
  }

  proceedToPayment(): void {
    // Generate order ID e.g. SH-1048 matching Figma design
    const orderId = 'SH-1048';
    this.router.navigate(['/order', orderId, 'payment']);
  }
}
