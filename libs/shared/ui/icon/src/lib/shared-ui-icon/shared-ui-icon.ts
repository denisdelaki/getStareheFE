import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

export type IconName =
  | 'arrow-right'
  | 'arrow-up-right'
  | 'arrow-up'
  | 'sparkle'
  | 'calendar'
  | 'users'
  | 'search'
  | 'check'
  | 'circle'
  | 'checkbox'
  | 'checkbox-checked'
  | 'mic';

@Component({
  selector: 'lib-shared-ui-icon',
  standalone: true,
  template: `
    <svg
      xmlns="http://www.w3.org/2000/svg"
      [attr.viewBox]="viewBox()"
      fill="none"
      stroke="currentColor"
      [attr.stroke-width]="strokeWidth()"
      stroke-linecap="round"
      stroke-linejoin="round"
      [class]="svgClass()"
      aria-hidden="true"
    >
      @switch (name()) {
        @case ('arrow-right') {
          <path d="M5 12h14M12 5l7 7-7 7" />
        }
        @case ('arrow-up-right') {
          <path d="M7 17L17 7M7 7h10v10" />
        }
        @case ('sparkle') {
          <path
            fill="currentColor"
            stroke="none"
            d="M9.813 15.904L9 18.75l-.813-2.846a4.5 4.5 0 00-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 003.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 003.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 00-3.09 3.09z"
          />
        }
        @case ('calendar') {
          <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
          <line x1="16" y1="2" x2="16" y2="6" />
          <line x1="8" y1="2" x2="8" y2="6" />
          <line x1="3" y1="10" x2="21" y2="10" />
        }
        @case ('users') {
          <path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2" />
          <circle cx="9" cy="7" r="4" />
          <path d="M23 21v-2a4 4 0 00-3-3.87" />
          <path d="M16 3.13a4 4 0 010 7.75" />
        }
        @case ('search') {
          <circle cx="11" cy="11" r="8" />
          <line x1="21" y1="21" x2="16.65" y2="16.65" />
        }
        @case ('check') {
          <polyline points="20 6 9 17 4 12" />
        }
        @case ('arrow-up') {
          <path d="M12 19V5M5 12l7-7 7 7" />
        }
        @case ('circle') {
          <circle cx="12" cy="12" r="8" />
        }
        @case ('checkbox') {
          <rect x="4" y="4" width="16" height="16" rx="3" />
        }
        @case ('checkbox-checked') {
          <rect x="4" y="4" width="16" height="16" rx="3" />
          <polyline points="8 12 11 15 16 9" />
        }
        @case ('mic') {
          <rect x="9" y="2" width="6" height="12" rx="3" />
          <path d="M19 10a7 7 0 01-14 0M12 19v3" />
        }
      }
    </svg>
  `,
  styles: [
    `
      :host {
        display: inline-flex;
        align-items: center;
        justify-content: center;
      }
    `,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SharedUiIcon {
  readonly name = input.required<IconName>();
  readonly size = input<'xs' | 'sm' | 'md' | 'lg'>('md');
  readonly customClass = input<string>('');

  readonly viewBox = computed(() => (this.name() === 'sparkle' ? '0 0 18 24' : '0 0 24 24'));
  readonly strokeWidth = computed(() => (this.name() === 'sparkle' ? '0' : '1.75'));

  readonly svgClass = computed(() => {
    const sizeMap = {
      xs: 'w-3 h-3',
      sm: 'w-3.5 h-3.5',
      md: 'w-4 h-4',
      lg: 'w-5 h-5',
    };
    return `${sizeMap[this.size()]} ${this.customClass()}`.trim();
  });
}
