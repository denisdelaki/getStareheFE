import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { NgOptimizedImage } from '@angular/common';
import { BookingSearchBarComponent, StaySearchQuery } from '@org/booking-ui';
import { HeroContent } from '../models/home-content.model';

@Component({
  selector: 'app-hero-section',
  standalone: true,
  imports: [NgOptimizedImage, BookingSearchBarComponent],
  template: `
    <section class="w-full relative pb-14 sm:pb-20">
      <!-- Outer Inset Container -->
      <div class="max-w-content mx-auto px-4 sm:px-8 lg:px-16">
        <!-- Hero Card -->
        <div class="relative w-full rounded-[28px] sm:rounded-[32px] overflow-hidden min-h-[500px] sm:min-h-[580px] lg:min-h-[620px] flex flex-col justify-end p-6 sm:p-10 lg:p-14 shadow-sm">
          <!-- Background Image with NgOptimizedImage and Priority for LCP -->
          <img
            [ngSrc]="content().imageUrl"
            [alt]="content().imageAlt"
            priority
            fill
            sizes="(max-width: 1024px) 100vw, 95vw"
            class="object-cover object-center"
          />

          <!-- Dark Gradient Scrim Overlay for WCAG Contrast -->
          <div
            class="absolute inset-0 z-10 pointer-events-none"
            style="background: linear-gradient(180deg, rgba(0,0,0,0.05) 0%, rgba(0,0,0,0.2) 40%, rgba(0,0,0,0.78) 100%);"
            aria-hidden="true"
          ></div>

          <!-- Overlaid Content -->
          <div class="relative z-20 flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-8 sm:pb-12">
            <!-- Left Info -->
            <div class="max-w-2xl text-white">
              <span class="block font-sans text-[11px] sm:text-xs uppercase tracking-[0.2em] text-white/90 font-medium mb-3">
                {{ content().eyebrow }}
              </span>
              <h1 class="font-serif text-4xl sm:text-5xl lg:text-[62px] text-white font-normal leading-[1.08] tracking-tight">
                {{ content().title }}
              </h1>
              <p class="font-sans text-sm sm:text-base text-white/90 mt-4 leading-relaxed max-w-lg font-normal">
                {{ content().subtext }}
              </p>
            </div>

            <!-- Bottom-Right Coordinates -->
            <div class="text-left lg:text-right pb-1">
              <span class="font-sans text-[10px] sm:text-[11px] tracking-[0.2em] uppercase text-white/85 font-medium whitespace-nowrap">
                {{ content().coordinates }}
              </span>
            </div>
          </div>
        </div>

        <!-- Overlapping Booking Search Bar -->
        <div class="relative z-30 -mt-8 sm:-mt-10 px-2 sm:px-6">
          <lib-booking-search-bar (search)="onSearch($event)" />
        </div>
      </div>
    </section>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HeroSectionComponent {
  readonly content = input.required<HeroContent>();
  readonly search = output<StaySearchQuery>();

  onSearch(query: StaySearchQuery): void {
    this.search.emit(query);
  }
}
