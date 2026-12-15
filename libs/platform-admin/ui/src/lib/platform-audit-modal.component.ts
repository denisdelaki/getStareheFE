import { ChangeDetectionStrategy, Component, input, output, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

export interface AuditActionRequest {
  confirmed: boolean;
  reason: string;
  stepUpPassword?: string;
}

@Component({
  selector: 'lib-platform-audit-modal',
  standalone: true,
  imports: [CommonModule, FormsModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (isOpen()) {
      <div class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm" role="dialog" aria-modal="true">
        <div class="bg-white rounded-2xl border border-[#E8E5DF] shadow-2xl max-w-lg w-full p-6 space-y-4">
          <div>
            <div class="flex items-center justify-between">
              <h3 class="text-lg font-serif font-normal text-[#1C1C1E] tracking-tight">
                {{ title() }}
              </h3>
              <button
                type="button"
                (click)="onCancel()"
                [disabled]="isSubmitting()"
                class="text-[#737373] hover:text-[#1C1C1E] text-sm p-1 rounded transition-colors"
                aria-label="Close dialog"
              >
                ✕
              </button>
            </div>
            <p class="text-xs text-[#737373] mt-1 leading-relaxed">
              {{ description() }}
            </p>
          </div>

          @if (isDangerous()) {
            <div class="p-3 bg-rose-50 border border-rose-200 rounded-xl text-rose-800 text-xs">
              <span class="font-semibold block mb-0.5">Sensitive Action Warning</span>
              This action immediately affects tenant operations across public sites, portals, and dashboards.
            </div>
          }

          <div class="space-y-2">
            <label class="block text-xs font-medium text-[#1C1C1E]">
              Audit Reason <span class="text-rose-600">*</span>
            </label>
            <textarea
              [(ngModel)]="reason"
              placeholder="State the justification for this action (e.g. 'Requested by tenant owner via ticket #428', 'Payment non-receipt')"
              rows="3"
              class="w-full text-xs p-3 rounded-xl border border-[#E8E5DF] bg-[#FAF8F5] text-[#1C1C1E] focus:outline-none focus:ring-1 focus:ring-[#1C1C1E] placeholder:text-[#A3A3A3]"
            ></textarea>
            @if (reasonError()) {
              <p class="text-[11px] text-rose-600">{{ reasonError() }}</p>
            }
          </div>

          @if (requiresStepUp()) {
            <div class="space-y-2 pt-2 border-t border-[#F0EFEB]">
              <label class="block text-xs font-medium text-[#1C1C1E]">
                Confirm Platform Operator Password (Step-Up Re-Auth) <span class="text-rose-600">*</span>
              </label>
              <input
                type="password"
                [(ngModel)]="stepUpPassword"
                placeholder="Enter your platform operator password"
                class="w-full text-xs p-2.5 rounded-xl border border-[#E8E5DF] bg-[#FAF8F5] text-[#1C1C1E] focus:outline-none focus:ring-1 focus:ring-[#1C1C1E]"
              />
            </div>
          }

          @if (errorMessage()) {
            <p role="alert" class="text-xs text-rose-700">{{ errorMessage() }}</p>
          }

          <div class="flex items-center justify-end gap-3 pt-3 border-t border-[#F0EFEB]">
            <button
              type="button"
              (click)="onCancel()"
              [disabled]="isSubmitting()"
              class="px-4 py-2 text-xs font-medium rounded-xl border border-[#E8E5DF] bg-white text-[#1C1C1E] hover:bg-[#FAF8F5] transition-colors"
            >
              Cancel
            </button>
            <button
              type="button"
              (click)="onConfirm()"
              [disabled]="isSubmitting() || reason.trim().length < 5"
              class="px-4 py-2 text-xs font-medium rounded-xl text-white transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              [class.bg-rose-600]="isDangerous()"
              [class.hover:bg-rose-700]="isDangerous()"
              [class.bg-[#1C1C1E]]="!isDangerous()"
              [class.hover:bg-black]="!isDangerous()"
            >
              @if (isSubmitting()) {
                Processing...
              } @else {
                {{ confirmLabel() }}
              }
            </button>
          </div>
        </div>
      </div>
    }
  `,
})
export class PlatformAuditModalComponent {
  readonly isOpen = input<boolean>(false);
  readonly title = input.required<string>();
  readonly description = input.required<string>();
  readonly confirmLabel = input<string>('Confirm Action');
  readonly isDangerous = input<boolean>(false);
  readonly requiresStepUp = input<boolean>(false);
  readonly isSubmitting = input<boolean>(false);
  readonly errorMessage = input<string>('');

  readonly cancel = output<void>();
  readonly submitAction = output<AuditActionRequest>();

  reason = '';
  stepUpPassword = '';
  readonly reasonError = signal<string | null>(null);

  onCancel() {
    this.reason = '';
    this.stepUpPassword = '';
    this.reasonError.set(null);
    this.cancel.emit();
  }

  onConfirm() {
    if (this.reason.trim().length < 5) {
      this.reasonError.set('Please provide a descriptive audit reason of at least 5 characters.');
      return;
    }
    this.reasonError.set(null);
    this.submitAction.emit({
      confirmed: true,
      reason: this.reason.trim(),
      stepUpPassword: this.stepUpPassword.trim() || undefined,
    });
  }
}
