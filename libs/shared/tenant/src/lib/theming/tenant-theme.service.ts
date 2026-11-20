import { Injectable } from '@angular/core';
import type { TenantTheme } from '../models/tenant.models';

@Injectable({ providedIn: 'root' })
export class TenantThemeService {
  applyTheme(theme: TenantTheme): void {
    const documentElement = (
      globalThis as {
        document?: { documentElement: { style: { setProperty: (key: string, value: string) => void } } };
      }
    ).document?.documentElement;

    if (!documentElement) {
      return;
    }

    documentElement.style.setProperty('--color-brand-primary', theme.brandPrimary);
    documentElement.style.setProperty('--color-brand-secondary', theme.brandSecondary);
    documentElement.style.setProperty('--color-surface', theme.surface);
    documentElement.style.setProperty('--color-foreground', theme.foreground);
  }
}
