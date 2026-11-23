import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'lib-kpi-card',
  standalone: true,
  imports: [CommonModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="bg-white rounded-2xl p-6 border border-[#E8E5DF] flex flex-col justify-between h-full shadow-[0_1px_3px_rgba(0,0,0,0.02)]">
      <div>
        <span class="text-[11px] font-semibold tracking-[0.12em] text-[#737373] uppercase block">
          {{ label() }}
        </span>
        <div class="mt-3 text-3xl font-normal text-[#1C1C1E] tracking-tight">
          {{ value() }}
        </div>
      </div>
      <div class="mt-4 pt-2 flex items-center text-xs text-[#525252]">
        @if (delta()) {
          <span class="inline-flex items-center gap-1 font-medium" [class.text-emerald-700]="deltaPositive()" [class.text-rose-700]="!deltaPositive()">
            {{ delta() }}
          </span>
        }
        @if (sublabel()) {
          <span [class.ml-2]="delta()" class="text-[#737373]">{{ sublabel() }}</span>
        }
      </div>
    </div>
  `,
})
export class KpiCardComponent {
  readonly label = input.required<string>();
  readonly value = input.required<string>();
  readonly delta = input<string>();
  readonly deltaPositive = input<boolean>(true);
  readonly sublabel = input<string>();
}
