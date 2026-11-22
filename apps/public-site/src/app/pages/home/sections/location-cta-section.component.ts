import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { SharedUiButton } from '@org/shared-ui-button';
import { LocationCtaContent } from '../models/home-content.model';

@Component({
  selector: 'app-location-cta-section',
  standalone: true,
  imports: [RouterLink, SharedUiButton],
  template: `
    <section class="w-full py-16 sm:py-24">
      <div class="max-w-content mx-auto px-6 sm:px-10 lg:px-16">
        <!-- Wide Rounded Split Card -->
        <div class="rounded-[28px] sm:rounded-[32px] overflow-hidden bg-surface shadow-sm border border-border/50 grid grid-cols-1 lg:grid-cols-12 items-stretch">
          <!-- Left: Aerial Photo (~54% width on desktop) -->
          <div class="lg:col-span-7 relative min-h-[320px] sm:min-h-[400px] lg:min-h-[480px] overflow-hidden bg-neutral-100">
            <img
              [src]="content().imageUrl"
              [alt]="content().imageAlt"
              loading="lazy"
              class="w-full h-full object-cover object-center"
            />
          </div>

          <!-- Right: White Content Panel (~46% width on desktop) -->
          <div class="lg:col-span-5 p-8 sm:p-12 lg:p-14 flex flex-col justify-center bg-surface">
            <span class="block font-sans text-xs uppercase tracking-[0.2em] text-muted font-medium mb-4">
              {{ content().eyebrow }}
            </span>

            <h2 class="font-serif text-3xl sm:text-4xl lg:text-[40px] text-ink font-normal leading-[1.18] tracking-tight">
              {{ content().titlePart1 }}<br />
              {{ content().titlePart2 }}
            </h2>

            <div class="font-sans text-sm sm:text-[15px] text-muted leading-relaxed mt-6 space-y-1">
              <p>{{ content().address }}</p>
              <p>{{ content().distance }}</p>
              <p>{{ content().assistance }}</p>
            </div>

            <div class="mt-8 pt-2">
              <a
                lib-button
                variant="secondary"
                size="md"
                routerLink="/arrival"
                aria-label="Plan your arrival"
              >
                {{ content().ctaLabel }}
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LocationCtaSectionComponent {
  readonly content = input.required<LocationCtaContent>();
}
