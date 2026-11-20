import { Injectable } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class TenantResolutionService {
  resolveTenantIdentifier(hostname: string): string | null {
    const normalized = hostname.toLowerCase();
    const parts = normalized.split('.');

    if (parts.length >= 3) {
      return parts[0];
    }

    return null;
  }
}
