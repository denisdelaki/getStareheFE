import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'lib-status-badge',
  standalone: true,
  imports: [CommonModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <span
      class="inline-flex items-center gap-1.5 text-xs font-normal"
      [ngClass]="classes()"
    >
      @if (showDot()) {
        <span class="w-1.5 h-1.5 rounded-full" [ngClass]="dotClass()"></span>
      }
      <span>{{ status() }}</span>
    </span>
  `,
})
export class StatusBadgeComponent {
  readonly status = input.required<string>();

  readonly normalized = computed(() => this.status().toLowerCase());

  readonly showDot = computed(() => {
    const s = this.normalized();
    return s === 'active' || s === 'published' || s === 'confirmed' || s === 'available';
  });

  readonly dotClass = computed(() => {
    const s = this.normalized();
    if (s === 'active' || s === 'published' || s === 'confirmed' || s === 'available') {
      return 'bg-emerald-500';
    }
    return 'bg-[#737373]';
  });

  readonly classes = computed(() => {
    const s = this.normalized();
    if (s === 'cleaning') {
      return 'text-[#D97706]';
    }
    if (s === 'low stock' || s === 'cancelled' || s === 'overdue' || s === 'failed') {
      return 'text-[#DC2626] font-medium';
    }
    if (s === 'maintenance') {
      return 'text-[#737373]';
    }
    if (s === 'occupied') {
      return 'text-[#1C1C1E] font-medium';
    }
    if (s === 'draft') {
      return 'text-[#737373]';
    }
    return 'text-[#1C1C1E]';
  });
}
