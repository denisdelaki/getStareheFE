import { ChangeDetectionStrategy, Component, signal } from '@angular/core';

const permissionMessage = signal('');

export function getPermissionDeniedMessage(status: number, body: unknown): string | null {
  if (status !== 403 || !body || typeof body !== 'object' || !('error' in body)) return null;
  const error = body.error;
  if (!error || typeof error !== 'object' || !('code' in error) || error.code !== 'PERMISSION_DENIED') return null;
  return (
    'message' in error && typeof error.message === 'string' && error.message.trim()
      ? error.message
      : 'You do not have permission to perform this action.'
  );
}

export function reportPermissionDenied(status: number, body: unknown): void {
  const message = getPermissionDeniedMessage(status, body);
  if (message) permissionMessage.set(message);
}

@Component({
  selector: 'lib-permission-notice',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (message()) {
      <div role="alert" class="fixed z-[100] top-4 right-4 max-w-sm rounded-xl border border-red-300 bg-white p-4 text-sm text-red-800 shadow-lg">
        <p>{{ message() }}</p>
        <button type="button" class="mt-2 underline" (click)="dismiss()">Dismiss</button>
      </div>
    }
  `,
})
export class PermissionNoticeComponent {
  readonly message = permissionMessage.asReadonly();

  dismiss(): void {
    permissionMessage.set('');
  }
}
