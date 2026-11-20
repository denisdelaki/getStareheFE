import { ChangeDetectionStrategy, Component } from '@angular/core';

@Component({
  selector: 'gst-auth-login',
  standalone: true,
  template: `
    <section class="rounded-lg border border-border bg-card p-6 shadow-sm">
      <h1 class="mb-2 text-xl font-semibold">Sign in</h1>
      <p class="text-sm text-muted">
        Authentication UI scaffold. Connect this screen to DRF auth endpoints.
      </p>
    </section>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AuthLoginComponent {}
