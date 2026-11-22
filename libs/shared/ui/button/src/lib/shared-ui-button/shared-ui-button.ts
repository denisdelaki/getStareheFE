import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { IconName, SharedUiIcon } from '@org/shared-ui-icon';

export type ButtonVariant = 'primary' | 'secondary' | 'ghost';
export type ButtonSize = 'sm' | 'md' | 'lg';

@Component({
  selector: 'button[lib-button], a[lib-button]',
  standalone: true,
  imports: [SharedUiIcon],
  template: `
    <span class="inline-flex items-center gap-2">
      <ng-content></ng-content>
      @if (trailingIcon()) {
        <lib-shared-ui-icon [name]="trailingIcon()!" [size]="iconSize()" />
      }
    </span>
  `,
  host: {
    '[class]': 'classes()',
    '[attr.type]': 'type()',
    '[attr.disabled]': 'disabled() ? true : null',
    '[attr.aria-disabled]': 'disabled() ? true : null',
    '[attr.aria-label]': 'ariaLabel() || null',
  },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SharedUiButton {
  readonly variant = input<ButtonVariant>('primary');
  readonly size = input<ButtonSize>('md');
  readonly trailingIcon = input<IconName | undefined>(undefined);
  readonly type = input<'button' | 'submit' | 'reset'>('button');
  readonly disabled = input<boolean>(false);
  readonly ariaLabel = input<string | undefined>(undefined);
  readonly fullWidth = input<boolean>(false);

  protected readonly iconSize = computed(() => {
    switch (this.size()) {
      case 'sm':
        return 'xs';
      case 'lg':
        return 'md';
      default:
        return 'sm';
    }
  });

  protected readonly classes = computed(() => {
    const base =
      'inline-flex items-center justify-center font-medium font-sans rounded-button-sm transition-all duration-200 cursor-pointer select-none outline-none focus-visible:ring-2 focus-visible:ring-ink focus-visible:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed disabled:pointer-events-none';

    const sizeMap = {
      sm: 'px-4 py-2 text-xs tracking-normal',
      md: 'px-5 py-2.5 text-sm tracking-normal',
      lg: 'px-6 py-3 text-base tracking-normal',
    };

    const variantMap = {
      primary: 'bg-ink text-surface hover:bg-[#2C2C2E] active:bg-[#000000] shadow-sm',
      secondary:
        'bg-surface text-ink border border-border hover:bg-[#F7F5F0] active:bg-[#EDE9E1] shadow-none',
      ghost: 'bg-transparent text-ink hover:bg-black/5 active:bg-black/10',
    };

    const widthClass = this.fullWidth() ? 'w-full' : '';

    return `${base} ${sizeMap[this.size()]} ${variantMap[this.variant()]} ${widthClass}`.trim();
  });
}
