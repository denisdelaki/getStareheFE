import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { CommonModule } from '@angular/common';

export interface ActivityItem {
  id?: string;
  title: string;
  subtitle: string;
  timeAgo?: string;
}

@Component({
  selector: 'lib-activity-feed',
  standalone: true,
  imports: [CommonModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="bg-white rounded-2xl p-6 border border-[#E8E5DF] h-full flex flex-col justify-between shadow-[0_1px_3px_rgba(0,0,0,0.02)]">
      <div>
        <h3 class="text-xl font-serif font-normal text-[#1C1C1E] mb-6">
          Happening now
        </h3>

        <div class="space-y-5">
          @for (item of items(); track item.title + item.subtitle) {
            <div class="border-b border-[#F5F4F0] pb-4 last:border-b-0 last:pb-0">
              <div class="text-sm font-medium text-[#1C1C1E]">
                {{ item.title }}
              </div>
              <div class="text-xs text-[#737373] mt-0.5">
                {{ item.subtitle }}
              </div>
            </div>
          }
        </div>
      </div>
    </div>
  `,
})
export class ActivityFeedComponent {
  readonly items = input<ActivityItem[]>([]);
}
