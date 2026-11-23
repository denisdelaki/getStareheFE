import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'lib-platform-status-badge',
  standalone: true,
  imports: [CommonModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <span class="inline-flex items-center gap-1.5 text-xs font-normal" [ngClass]="classes()">
      @if (showDot()) {
        <span class="w-1.5 h-1.5 rounded-full" [ngClass]="dotClass()"></span>
      }
      <span>{{ status() }}</span>
      @if (isDiningOnly()) {
        <span class="ml-1.5 px-1.5 py-0.5 rounded text-[10px] font-medium bg-[#F5F4F0] text-[#737373] border border-[#E8E5DF] tracking-wide uppercase">
          Dining only
        </span>
      }
    </span>
  `,
})
export class PlatformStatusBadgeComponent {
  readonly status = input.required<string>();
  readonly isDiningOnly = input<boolean>(false);

  readonly normalized = computed(() => this.status().toLowerCase());

  readonly showDot = computed(() => {
    const s = this.normalized();
    return s === 'active' || s === 'onboarding' || s === 'suspended' || s === 'maintenance';
  });

  readonly dotClass = computed(() => {
    const s = this.normalized();
    if (s === 'active') return 'bg-emerald-500';
    if (s === 'onboarding') return 'bg-amber-500';
    if (s === 'suspended') return 'bg-rose-500';
    return 'bg-[#737373]';
  });

  readonly classes = computed(() => {
    const s = this.normalized();
    if (s === 'suspended') return 'text-rose-600 font-medium';
    if (s === 'onboarding') return 'text-[#1C1C1E]';
    return 'text-[#1C1C1E]';
  });
}
