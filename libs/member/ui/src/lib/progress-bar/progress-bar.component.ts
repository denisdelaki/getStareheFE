import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

@Component({
  selector: 'lib-progress-bar',
  template: `
    <div class="w-full">
      <div class="h-2 w-full overflow-hidden rounded-full bg-white/10">
        <div
          class="h-full rounded-full transition-all duration-700 ease-out"
          [style.width.%]="clampedPercent()"
          [style.backgroundColor]="color()"
        ></div>
      </div>
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProgressBarComponent {
  readonly progress = input<number>(75); // 0 to 100
  readonly color = input<string>('#C5A880'); // Gold

  readonly clampedPercent = computed(() =>
    Math.min(100, Math.max(0, this.progress())),
  );
}
