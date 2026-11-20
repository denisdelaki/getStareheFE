import { Injectable, signal } from '@angular/core';
import type { TenantContext } from '../models/tenant.models';

@Injectable({ providedIn: 'root' })
export class TenantConfigService {
  private readonly tenantContextSignal = signal<TenantContext | null>(null);

  readonly tenantContext = this.tenantContextSignal.asReadonly();

  setTenantContext(context: TenantContext): void {
    this.tenantContextSignal.set(context);
  }
}
