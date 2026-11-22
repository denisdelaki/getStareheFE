import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { SharedUiIcon } from '@org/shared-ui-icon';
import { ExperiencesSectionContent } from '../models/home-content.model';

@Component({
  selector: 'app-experiences-section',
  standalone: true,
  imports: [RouterLink, SharedUiIcon],
  template: `
    <section class="w-full py-14 sm:py-20">
      <div class="max-w-content mx-auto px-6 sm:px-10 lg:px-16">
        <!-- Eyebrow & Title -->
        <div class="mb-10 sm:mb-12">
          <span class="block font-sans text-xs uppercase tracking-[0.2em] text-muted font-medium mb-3">
            {{ content().eyebrow }}
          </span>
          <h2 class="font-serif text-3xl sm:text-4xl lg:text-[42px] text-ink font-normal leading-tight tracking-tight">
            {{ content().title }}
          </h2>
        </div>

        <!-- 3 Landscape Image Cards -->
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8 items-stretch">
          @for (item of content().items; track item.id) {
            <a
              [routerLink]="item.route"
              class="group relative block aspect-[1.35/1] sm:aspect-[1.3/1] rounded-[24px] overflow-hidden shadow-sm hover:shadow-card transition-all duration-300 outline-none focus-visible:ring-2 focus-visible:ring-ink focus-visible:ring-offset-4"
              [attr.aria-label]="item.title + ' — ' + item.linkText"
            >
              <!-- Photo Asset -->
              <img
                [src]="item.imageUrl"
                [alt]="item.imageAlt"
                loading="lazy"
                class="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500"
              />

              <!-- Gradient Scrim for contrast >= 4.5:1 -->
              <div
                class="absolute inset-0 pointer-events-none"
                style="background: linear-gradient(180deg, rgba(0,0,0,0) 30%, rgba(0,0,0,0.4) 60%, rgba(0,0,0,0.85) 100%);"
                aria-hidden="true"
              ></div>

              <!-- Content Overlay at Lower Part -->
              <div class="absolute inset-x-0 bottom-0 p-6 sm:p-7 flex flex-col justify-end text-white z-10">
                <h3 class="font-serif text-2xl sm:text-[26px] text-white font-normal leading-snug">
                  {{ item.title }}
                </h3>
                <div class="mt-2.5 inline-flex items-center gap-1.5 text-xs sm:text-sm font-sans text-white/90 group-hover:text-white transition-colors">
                  <span>{{ item.linkText }}</span>
                  <lib-shared-ui-icon
                    name="arrow-up-right"
                    size="xs"
                    customClass="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 text-white/90"
                  />
                </div>
              </div>
            </a>
          }
        </div>
      </div>
    </section>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ExperiencesSectionComponent {
  readonly content = input.required<ExperiencesSectionContent>();
}
