import {
  Directive,
  TemplateRef,
  ViewContainerRef,
  effect,
  inject,
  input,
} from '@angular/core';
import { PlatformAuthService } from '../services/platform-auth.service';
import type { PlatformPermission } from '../models/platform-auth.models';

@Directive({
  selector: '[hasPlatformPermission]',
  standalone: true,
})
export class HasPlatformPermissionDirective {
  private readonly templateRef = inject(TemplateRef<unknown>);
  private readonly viewContainer = inject(ViewContainerRef);
  private readonly auth = inject(PlatformAuthService);

  readonly permission = input.required<PlatformPermission>({
    alias: 'hasPlatformPermission',
  });

  private hasView = false;

  constructor() {
    effect(() => {
      const requiredPerm = this.permission();
      const hasPerm = this.auth.hasPermission(requiredPerm);

      if (hasPerm && !this.hasView) {
        this.viewContainer.createEmbeddedView(this.templateRef);
        this.hasView = true;
      } else if (!hasPerm && this.hasView) {
        this.viewContainer.clear();
        this.hasView = false;
      }
    });
  }
}
