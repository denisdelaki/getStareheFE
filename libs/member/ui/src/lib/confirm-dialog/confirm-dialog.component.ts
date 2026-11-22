import {
  ChangeDetectionStrategy,
  Component,
  input,
  output,
} from '@angular/core';

@Component({
  selector: 'lib-confirm-dialog',
  template: `
    @if (open()) {
      <div
        class="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm"
        role="dialog"
        aria-modal="true"
        [attr.aria-labelledby]="titleId"
      >
        <div class="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">
          <h3 [id]="titleId" class="font-serif text-xl font-medium text-[#1C1C1E]">
            {{ title() }}
          </h3>
          <p class="mt-2 text-sm leading-relaxed text-[#6B6B6B]">
            {{ message() }}
          </p>

          <div class="mt-6 flex items-center justify-end gap-3">
            <button
              type="button"
              (click)="onCancel()"
              class="rounded-full border border-black/15 px-4 py-2 text-sm font-medium text-[#1C1C1E] transition hover:bg-black/5"
            >
              {{ cancelLabel() }}
            </button>
            <button
              type="button"
              (click)="onConfirm()"
              class="rounded-full bg-[#1C1C1E] px-5 py-2 text-sm font-medium text-white transition hover:bg-black/80"
            >
              {{ confirmLabel() }}
            </button>
          </div>
        </div>
      </div>
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ConfirmDialogComponent {
  readonly open = input<boolean>(false);
  readonly title = input.required<string>();
  readonly message = input.required<string>();
  readonly confirmLabel = input<string>('Confirm');
  readonly cancelLabel = input<string>('Cancel');

  readonly confirm = output<void>();
  readonly cancel = output<void>();

  readonly titleId = `dialog-title-${Math.random().toString(36).slice(2, 9)}`;

  onConfirm(): void {
    this.confirm.emit();
  }

  onCancel(): void {
    this.cancel.emit();
  }
}
