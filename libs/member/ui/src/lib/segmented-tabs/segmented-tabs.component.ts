import {
  ChangeDetectionStrategy,
  Component,
  input,
  output,
} from '@angular/core';

@Component({
  selector: 'lib-segmented-tabs',
  template: `
    <div class="flex flex-wrap items-center gap-3">
      @for (tab of tabs(); track tab) {
        <button
          type="button"
          (click)="selectTab(tab)"
          class="rounded-lg px-7 py-2.5 text-xs font-medium transition-all"
          [class.bg-[#1C1C1E]]="activeTab() === tab"
          [class.text-white]="activeTab() === tab"
          [class.shadow-xs]="activeTab() === tab"
          [class.bg-white]="activeTab() !== tab"
          [class.border]="activeTab() !== tab"
          [class.border-[#E8E5DF]]="activeTab() !== tab"
          [class.text-[#6B6B6B]]="activeTab() !== tab"
          [class.hover:text-[#1C1C1E]]="activeTab() !== tab"
        >
          {{ tab }}
        </button>
      }
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SegmentedTabsComponent {
  readonly tabs = input.required<readonly string[]>();
  readonly activeTab = input.required<string>();
  readonly tabChange = output<string>();

  selectTab(tab: string): void {
    if (tab !== this.activeTab()) {
      this.tabChange.emit(tab);
    }
  }
}
