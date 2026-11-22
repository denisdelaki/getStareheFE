import { Injectable } from '@angular/core';
import type { TenantConfig, TenantTheme } from '../models/tenant.models';

const ALLOWED_CSS_VARS = new Set([
  '--color-brand-primary',
  '--color-brand-secondary',
  '--color-surface',
  '--color-foreground',
  '--color-gold',
  '--color-page',
  '--color-ink',
  '--color-muted',
  '--color-border',
  '--color-border-subtle',
  '--color-card',
  '--font-serif',
  '--font-sans',
]);

@Injectable({ providedIn: 'root' })
export class TenantThemeService {
  applyTenantConfig(config: TenantConfig): void {
    const documentElement = (
      globalThis as {
        document?: {
          documentElement: {
            style: { setProperty: (key: string, value: string) => void };
          };
        };
      }
    ).document?.documentElement;

    if (!documentElement) {
      return;
    }

    // Apply color tokens safely
    for (const [key, val] of Object.entries(config.branding.colorTokens)) {
      if (ALLOWED_CSS_VARS.has(key)) {
        documentElement.style.setProperty(key, val);
      }
    }

    // Apply font family tokens safely
    for (const [key, val] of Object.entries(config.branding.fontFamilies)) {
      if (ALLOWED_CSS_VARS.has(key)) {
        documentElement.style.setProperty(key, val);
      }
    }
  }

  applyTheme(theme: TenantTheme): void {
    const documentElement = (
      globalThis as {
        document?: {
          documentElement: {
            style: { setProperty: (key: string, value: string) => void };
          };
        };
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
