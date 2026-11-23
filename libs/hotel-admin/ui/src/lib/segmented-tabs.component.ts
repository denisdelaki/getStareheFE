import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { CommonModule } from '@angular/common';

export interface TabItem {
  id: string;
  label: string;
  count?: number;
}

@Component({
  selector: 'lib-segmented-tabs',
  standalone: true,
  imports: [CommonModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="inline-flex items-center gap-1 bg-[#F5F3EF] p-1 rounded-xl border border-[#E8E5DF]">
      @for (tab of tabs(); track tab.id) {
        <button
          type="button"
          (click)="selectTab(tab.id)"
          class="px-4 py-1.5 text-xs font-medium rounded-lg transition-all flex items-center gap-1.5 cursor-pointer"
          [ngClass]="activeTab() === tab.id ? 'bg-[#1C1C1E] text-white shadow-sm' : 'text-[#737373] hover:text-[#1C1C1E]'"
        >
          <span>{{ tab.label }}</span>
          @if (tab.count !== undefined) {
            <span
              class="px-1.5 py-0.2 rounded-full text-[10px]"
              [ngClass]="activeTab() === tab.id ? 'bg-white/20 text-white' : 'bg-[#E8E5DF] text-[#737373]'"
            >
              {{ tab.count }}
            </span>
          }
        </button>
      }
    </div>
  `,
})
export class SegmentedTabsComponent {
  readonly tabs = input.required<TabItem[]>();
  readonly activeTab = input.required<string>();
  readonly tabChange = output<string>();

  selectTab(id: string): void {
    if (this.activeTab() !== id) {
      this.tabChange.emit(id);
    }
  }
}
