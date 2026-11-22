import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { TestimonialItem } from '../models/home-content.model';

@Component({
  selector: 'app-testimonial-section',
  standalone: true,
  template: `
    <section class="w-full py-20 sm:py-28 bg-page">
      <div class="max-w-content mx-auto px-6 sm:px-10 lg:px-16">
        <!-- Eyebrow -->
        <span class="block font-sans text-xs uppercase tracking-[0.2em] text-muted font-medium mb-12 sm:mb-16">
          {{ eyebrow() }}
        </span>

        <!-- Semantic Figure -->
        @if (testimonials().length > 0) {
          @let item = testimonials()[0];
          <figure class="w-full">
            <!-- Indented Large Serif Quote (starts at ~18% width on desktop) -->
            <div class="w-full lg:pl-[18%]">
              <blockquote class="font-serif text-2xl sm:text-3xl lg:text-[38px] text-ink font-normal leading-[1.3] max-w-4xl tracking-tight">
                {{ item.quote }}
              </blockquote>
            </div>

            <!-- Centered Attribution -->
            <figcaption class="mt-12 sm:mt-16 text-center font-sans text-[11px] sm:text-xs uppercase tracking-[0.2em] text-muted font-medium">
              <span>{{ item.author }}</span>
              <span aria-hidden="true" class="mx-2 text-border">·</span>
              <span>{{ item.location }}</span>
              <span class="mx-2 text-border">/</span>
              <span>{{ item.status }}</span>
            </figcaption>
          </figure>
        }
      </div>
    </section>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TestimonialSectionComponent {
  readonly eyebrow = input<string>('WORDS WE TREASURE');
  readonly testimonials = input.required<readonly TestimonialItem[]>();
}
