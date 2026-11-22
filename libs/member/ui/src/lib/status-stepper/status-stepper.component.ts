import { ChangeDetectionStrategy, Component, input } from '@angular/core';

export interface StepItem {
  id: string;
  label: string;
  completed: boolean;
  current: boolean;
}

@Component({
  selector: 'lib-status-stepper',
  template: `
    <div class="w-full py-2">
      <div class="grid grid-cols-4 gap-2 sm:gap-4">
        @for (step of steps(); track step.id; let idx = $index) {
          <div class="flex flex-col gap-2">
            <!-- Progress line -->
            <div
              class="h-1 w-full rounded-full transition-colors"
              [class.bg-[#2D4530]]="step.completed || step.current"
              [class.bg-[#E5E0D8]]="!step.completed && !step.current"
            ></div>
            <!-- Step label & status icon -->
            <div class="flex items-center gap-1.5 text-xs">
              @if (step.completed) {
                <span class="font-medium text-[#2D4530]">✓</span>
                <span class="font-medium text-[#1C1C1E]">{{ step.label }}</span>
              } @else if (step.current) {
                <span class="font-bold text-[#2D4530]">✓</span>
                <span class="font-semibold text-[#1C1C1E]">{{ step.label }}</span>
              } @else {
                <span class="text-[#A39E93]">○</span>
                <span class="text-[#8C867A]">{{ step.label }}</span>
              }
            </div>
          </div>
        }
      </div>
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class StatusStepperComponent {
  readonly steps = input.required<readonly StepItem[]>();
}
