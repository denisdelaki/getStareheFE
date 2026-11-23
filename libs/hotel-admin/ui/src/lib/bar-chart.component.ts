import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { CommonModule } from '@angular/common';

export interface BarChartItem {
  label?: string;
  day?: string;
  value?: number;
  amount?: number;
  active?: boolean;
  isCurrent?: boolean;
}

@Component({
  selector: 'lib-bar-chart',
  standalone: true,
  imports: [CommonModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="bg-white rounded-2xl p-6 border border-[#E8E5DF] h-full flex flex-col justify-between shadow-[0_1px_3px_rgba(0,0,0,0.02)]">
      <div>
        <div class="text-[11px] font-semibold tracking-[0.12em] text-[#737373] uppercase">
          {{ subtitle() }}
        </div>
        <h3 class="text-xl font-serif font-normal text-[#1C1C1E] mt-1">
          {{ title() }}
        </h3>
      </div>

      <div class="mt-8 flex items-end gap-6 h-48 relative pt-4">
        <!-- Y-axis guide labels -->
        <div class="flex flex-col justify-between h-full text-[10px] text-[#A3A3A3] pb-6 select-none">
          @for (tick of yTicks(); track tick) {
            <span>{{ tick }}</span>
          }
        </div>

        <!-- Bars container -->
        <div class="flex-1 flex items-end justify-between h-full gap-2 sm:gap-4 pb-6 border-b border-[#F0EFEB]">
          @for (bar of normalizedBars(); track bar.label) {
            <div class="flex-1 flex flex-col items-center h-full justify-end group">
              <div
                class="w-full max-w-[42px] transition-all duration-300 rounded-t-md"
                [style.height.%]="bar.heightPercent"
                [ngClass]="bar.active ? 'bg-[#1C1C1E]' : 'bg-[#C5A869] hover:bg-[#B89B5E]'"
                [title]="bar.label + ': ' + bar.value"
              ></div>
              <span class="text-[11px] text-[#737373] mt-2 group-hover:text-[#1C1C1E] select-none">
                {{ bar.label }}
              </span>
            </div>
          }
        </div>
      </div>
    </div>
  `,
})
export class BarChartComponent {
  readonly title = input<string>('Revenue, with perspective.');
  readonly subtitle = input<string>('LAST 7 DAYS / KES 2.84M');
  readonly yTicks = input<string[]>(['450k', '300k', '150k']);
  readonly maxValue = input<number>(500000);
  readonly data = input<BarChartItem[]>([]);

  readonly normalizedBars = computed(() => {
    const list = Array.isArray(this.data()) ? this.data() : [];
    const max = this.maxValue() || 1;

    return list.map((item) => {
      const label = item.label ?? item.day ?? '';
      const value = item.value ?? item.amount ?? 0;
      const active = item.active ?? item.isCurrent ?? false;
      return {
        label,
        value,
        active,
        heightPercent: Math.min(100, Math.max(8, Math.round((value / max) * 100))),
      };
    });
  });
}
