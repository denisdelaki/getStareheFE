import {
  ChangeDetectionStrategy,
  Component,
  input,
  output,
} from '@angular/core';

@Component({
  selector: 'lib-segmented-tabs',
  template: `
    <div class="inline-flex rounded-full border border-black/10 bg-transparent p-1">
      @for (tab of tabs(); track tab) {
        <button
          type="button"
          (click)="selectTab(tab)"
          class="rounded-full px-5 py-2 text-sm font-medium transition-all"
          [class.bg-[#1C1C1E]]="activeTab() === tab"
          [class.text-white]="activeTab() === tab"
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
