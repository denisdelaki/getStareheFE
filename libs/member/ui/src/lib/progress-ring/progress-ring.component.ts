import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

@Component({
  selector: 'lib-progress-ring',
  template: `
    <div class="relative inline-flex items-center justify-center">
      <svg [attr.width]="size()" [attr.height]="size()" class="-rotate-90 transform">
        <!-- Background track -->
        <circle
          [attr.cx]="center()"
          [attr.cy]="center()"
          [attr.r]="radius()"
          stroke="rgba(255, 255, 255, 0.06)"
          [attr.stroke-width]="strokeWidth()"
          fill="transparent"
        />
        <!-- Gold active progress stroke -->
        <circle
          [attr.cx]="center()"
          [attr.cy]="center()"
          [attr.r]="radius()"
          [attr.stroke]="strokeColor()"
          [attr.stroke-width]="strokeWidth()"
          stroke-linecap="round"
          fill="transparent"
          [attr.stroke-dasharray]="circumference()"
          [attr.stroke-dashoffset]="dashOffset()"
          class="transition-all duration-700 ease-out"
        />
      </svg>
      <!-- Center text -->
      <div class="absolute inset-0 flex flex-col items-center justify-center text-center">
        <span class="font-serif text-3xl font-medium tracking-tight text-white">
          {{ displayValue() }}
        </span>
        @if (sublabel()) {
          <span class="mt-0.5 text-xs text-white/60">{{ sublabel() }}</span>
        }
      </div>
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProgressRingComponent {
  readonly current = input<number>(7500);
  readonly max = input<number>(10000);
  readonly size = input<number>(140);
  readonly strokeWidth = input<number>(6);
  readonly strokeColor = input<string>('#C5A880');
  readonly sublabel = input<string>('');

  readonly center = computed(() => this.size() / 2);
  readonly radius = computed(() => this.center() - this.strokeWidth() / 2);
  readonly circumference = computed(() => 2 * Math.PI * this.radius());

  readonly percent = computed(() => {
    const m = this.max();
    if (m <= 0) return 0;
    return Math.min(1, Math.max(0, this.current() / m));
  });

  readonly dashOffset = computed(() => {
    return this.circumference() * (1 - this.percent());
  });

  readonly displayValue = computed(() => {
    return this.current().toLocaleString('en-US');
  });
}
