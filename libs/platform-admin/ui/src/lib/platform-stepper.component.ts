import { ChangeDetectionStrategy, Component, EventEmitter, input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';

export interface OnboardingStepItem {
  id: number;
  label: string;
}

@Component({
  selector: 'lib-platform-stepper',
  standalone: true,
  imports: [CommonModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <nav class="w-full border-b border-[#E8E5DF]" aria-label="Onboarding Steps">
      <div class="grid grid-cols-4 gap-4">
        @for (step of steps; track step.id) {
          <button
            type="button"
            (click)="selectStep(step.id)"
            [disabled]="step.id > maxReachableStep()"
            class="text-left pb-3 pt-1 transition-colors relative flex items-center justify-between"
            [class.border-b-2]="currentStep() === step.id"
            [class.border-[#1C1C1E]]="currentStep() === step.id"
            [class.border-transparent]="currentStep() !== step.id"
            [class.cursor-pointer]="step.id <= maxReachableStep()"
            [class.cursor-not-allowed]="step.id > maxReachableStep()"
            [class.opacity-50]="step.id > maxReachableStep()"
          >
            <span
              class="text-sm tracking-tight"
              [class.font-medium]="currentStep() === step.id"
              [class.text-[#1C1C1E]]="currentStep() === step.id"
              [class.text-[#737373]]="currentStep() !== step.id"
            >
              {{ step.id }} {{ step.label }}
            </span>
          </button>
        }
      </div>
    </nav>
  `,
})
export class PlatformStepperComponent {
  readonly currentStep = input.required<number>();
  readonly maxReachableStep = input<number>(4);
  @Output() readonly stepChange = new EventEmitter<number>();

  readonly steps: OnboardingStepItem[] = [
    { id: 1, label: 'Property' },
    { id: 2, label: 'Brand' },
    { id: 3, label: 'Plan & features' },
    { id: 4, label: 'Go live' },
  ];

  selectStep(stepId: number) {
    if (stepId <= this.maxReachableStep()) {
      this.stepChange.emit(stepId);
    }
  }
}
