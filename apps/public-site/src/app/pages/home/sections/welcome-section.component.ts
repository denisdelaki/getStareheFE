import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { WelcomeContent } from '../models/home-content.model';

@Component({
  selector: 'app-welcome-section',
  standalone: true,
  template: `
    <section class="w-full py-16 sm:py-24">
      <div class="max-w-content mx-auto px-6 sm:px-10 lg:px-16">
        <div class="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-16 items-start">
          <!-- Left Column (approx 2/3 width) -->
          <div class="lg:col-span-8">
            <span class="block font-sans text-xs uppercase tracking-[0.2em] text-muted font-medium mb-4">
              {{ content().eyebrow }}
            </span>
            <h2 class="font-serif text-3xl sm:text-4xl lg:text-[44px] text-ink font-normal leading-[1.18] tracking-tight">
              {{ content().titlePart1 }}<br />
              {{ content().titlePart2 }}
            </h2>
          </div>

          <!-- Right Column (approx 1/3 width, top-aligned) -->
          <div class="lg:col-span-4 lg:pt-8">
            <p class="font-sans text-sm sm:text-[15px] text-muted leading-relaxed font-normal">
              {{ content().paragraph }}
            </p>
          </div>
        </div>
      </div>
    </section>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class WelcomeSectionComponent {
  readonly content = input.required<WelcomeContent>();
}
