import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
} from '@angular/core';
import { SharedUiIcon } from '@org/shared-ui-icon';

export const BOOKING_STEPS = [
  'Dates & guests',
  'Room & extras',
  'Your details',
  'Payment',
  'Confirmation',
] as const;

type StepState = 'done' | 'current' | 'upcoming';

@Component({
  selector: 'lib-booking-stepper',
  standalone: true,
  imports: [SharedUiIcon],
  templateUrl: './booking-stepper.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class BookingStepperComponent {
  readonly steps = input<readonly string[]>(BOOKING_STEPS);
  /** Zero-based index of the active step. */
  readonly current = input.required<number>();

  protected readonly columns = computed(
    () => `repeat(${this.steps().length}, minmax(0, 1fr))`
  );

  protected readonly items = computed(() =>
    this.steps().map((label, index) => {
      const state: StepState =
        index < this.current()
          ? 'done'
          : index === this.current()
            ? 'current'
            : 'upcoming';
      return { label, state, number: String(index + 1).padStart(2, '0') };
    })
  );
}
