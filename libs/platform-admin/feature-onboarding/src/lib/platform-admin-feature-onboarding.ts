import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { buildTenantAppUrls, VERCEL_APP_ORIGINS } from '@org/shared-tenant';
import { PlatformAdminDataService } from '@org/platform-admin-data-access';
import { PlatformStepperComponent } from '@org/platform-admin-ui';
import type { PlatformTenantRecord, PropertyCategory } from '@org/shared-types';

export interface ProvisioningStepState {
  label: string;
  done: boolean;
  active: boolean;
}

@Component({
  selector: 'lib-platform-admin-feature-onboarding',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    RouterLink,
    PlatformStepperComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './platform-admin-feature-onboarding.html',
  styleUrl: './platform-admin-feature-onboarding.css',
})
export class PlatformAdminFeatureOnboarding {
  private readonly dataService = inject(PlatformAdminDataService);

  // Stepper state (1 to 4)
  readonly currentStep = signal<number>(1);
  readonly maxReachableStep = signal<number>(1);

  // Step 1: Property details state
  readonly hotelName = signal<string>('Acacia House');
  readonly propertyType = signal<PropertyCategory>('Boutique hotel');
  readonly country = signal<string>('Kenya');
  readonly numberOfRooms = signal<number>(12);
  readonly numberOfTables = signal<number>(24);
  readonly seatingCapacity = signal<number>(90);
  readonly isDiningOnly = signal<boolean>(false);
  readonly ownerEmail = signal<string>('hello@acaciahouse.com');
  readonly subdomain = signal<string>('acacia');

  // Async subdomain validation
  readonly subdomainChecking = signal<boolean>(false);
  readonly subdomainAvailable = signal<boolean>(true);
  readonly subdomainError = signal<string | null>(null);

  // Step 2: Brand state
  readonly primaryColor = signal<string>('#1C1C1E');
  readonly accentColor = signal<string>('#B89B5E');
  readonly headlineFont = signal<string>('Playfair Display');
  readonly bodyFont = signal<string>('Inter');
  readonly appearance = signal<'Light' | 'Dark' | 'System'>('Light');

  // Step 3: Plan & features state
  readonly selectedPlan = signal<'Starter' | 'Growth' | 'Luxury'>('Growth');
  readonly featureBookings = signal<boolean>(true);
  readonly featureDining = signal<boolean>(true);
  readonly featureCrm = signal<boolean>(true);
  readonly featureAi = signal<boolean>(true);
  readonly featureInventory = signal<boolean>(true);
  readonly featurePosBilling = signal<boolean>(true);
  readonly featureHappyHour = signal<boolean>(true);
  readonly featureTableReservations = signal<boolean>(true);
  readonly featureQrOrdering = signal<boolean>(true);

  // Step 4: Provisioning saga state
  readonly isProvisioning = signal<boolean>(false);
  readonly isProvisioned = signal<boolean>(false);
  readonly provisionedTenantId = signal<string | null>(null);
  readonly provisionedTenant = signal<PlatformTenantRecord | null>(null);
  readonly provisioningError = signal<string | null>(null);
  readonly copiedCredentialField = signal<'email' | 'password' | null>(null);

  readonly provisionedAdminCredentials = computed(
    () => this.provisionedTenant()?.adminCredentials ?? null
  );

  copyCredential(value: string, field: 'email' | 'password'): void {
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      void navigator.clipboard.writeText(value);
      this.copiedCredentialField.set(field);
      setTimeout(() => this.copiedCredentialField.set(null), 2000);
    }
  }

  readonly provisionedPublicUrl = computed(() => {
    const t = this.provisionedTenant();
    if (t?.publicUrl) return t.publicUrl;
    const id = this.provisionedTenantId();
    return buildTenantAppUrls(id)?.publicSite ?? VERCEL_APP_ORIGINS.publicSite;
  });

  readonly provisionedMemberUrl = computed(() => {
    const t = this.provisionedTenant();
    if (t?.memberUrl) return t.memberUrl;
    const id = this.provisionedTenantId();
    return buildTenantAppUrls(id)?.memberPortal ?? VERCEL_APP_ORIGINS.memberPortal;
  });

  readonly provisionedAdminUrl = computed(() => {
    const t = this.provisionedTenant();
    const id = this.provisionedTenantId();
    const base =
      t?.adminUrl ||
      buildTenantAppUrls(id)?.adminDashboard ||
      VERCEL_APP_ORIGINS.adminDashboard;
    return `${base.replace(/\/$/, '')}/services`;
  });

  readonly sagaSteps = signal<ProvisioningStepState[]>([
    { label: 'Allocating isolated tenant data store & schema partition', done: false, active: false },
    { label: 'Registering tenant subdomain & DNS routing layer', done: false, active: false },
    { label: 'Generating tenant administrator keys and audit log seeds', done: false, active: false },
    { label: 'Applying custom brand styling tokens and initial catalog', done: false, active: false },
  ]);

  readonly fullDomain = computed(() => {
    const sub = this.subdomain().trim().toLowerCase() || 'acacia';
    return `${sub}.getstarehe.com`;
  });

  readonly isDiningEstablishment = computed(() => {
    const pt = this.propertyType();
    return (
      pt === 'Restaurant & Bar' ||
      pt === 'Cafe / Bistro' ||
      pt === 'Fine dining' ||
      this.isDiningOnly()
    );
  });

  onPropertyTypeChange(newType: PropertyCategory) {
    this.propertyType.set(newType);
    if (newType === 'Restaurant & Bar' || newType === 'Cafe / Bistro' || newType === 'Fine dining') {
      this.isDiningOnly.set(true);
      this.numberOfRooms.set(0);
      this.featureBookings.set(false);
      this.featureDining.set(true);
    } else {
      this.isDiningOnly.set(false);
      if (this.numberOfRooms() === 0) {
        this.numberOfRooms.set(12);
      }
      this.featureBookings.set(true);
    }
  }

  toggleDiningOnly(checked: boolean) {
    this.isDiningOnly.set(checked);
    if (checked) {
      this.numberOfRooms.set(0);
      this.featureBookings.set(false);
      this.featureDining.set(true);
    } else {
      this.numberOfRooms.set(12);
      this.featureBookings.set(true);
    }
  }

  onSubdomainChange(value: string) {
    const sanitized = value.toLowerCase().replace(/[^a-z0-9-]/g, '');
    this.subdomain.set(sanitized);

    if (sanitized.length < 3) {
      this.subdomainAvailable.set(false);
      this.subdomainError.set('Subdomain must be at least 3 characters.');
      return;
    }

    this.subdomainChecking.set(true);
    this.subdomainError.set(null);

    // Live validation against mock backend
    setTimeout(() => {
      const isTaken = sanitized === 'starehe' || sanitized === 'bahari' || sanitized === 'admin';
      this.subdomainChecking.set(false);
      if (isTaken) {
        this.subdomainAvailable.set(false);
        this.subdomainError.set(`${sanitized}.getstarehe.com is already taken.`);
      } else {
        this.subdomainAvailable.set(true);
        this.subdomainError.set(null);
      }
    }, 150);
  }

  goToStep(step: number) {
    if (step >= 1 && step <= 4) {
      this.currentStep.set(step);
      if (step > this.maxReachableStep()) {
        this.maxReachableStep.set(step);
      }
    }
  }

  saveDraft() {
    this.dataService.saveDraft({
      id: `draft_${Date.now()}`,
      step: this.currentStep(),
      hotelName: this.hotelName(),
      propertyType: this.propertyType(),
      country: this.country(),
      numberOfRooms: this.isDiningEstablishment() ? 0 : this.numberOfRooms(),
      numberOfTables: this.isDiningEstablishment() ? this.numberOfTables() : undefined,
      seatingCapacity: this.isDiningEstablishment() ? this.seatingCapacity() : undefined,
      isDiningOnly: this.isDiningEstablishment(),
      ownerEmail: this.ownerEmail(),
      subdomain: this.fullDomain(),
      plan: this.selectedPlan(),
      features: this.buildFeaturesList(),
      brand: {
        primaryColor: this.primaryColor(),
        accentColor: this.accentColor(),
        headlineFont: this.headlineFont(),
        bodyFont: this.bodyFont(),
        appearance: this.appearance(),
      },
      updatedAt: new Date().toISOString(),
    });

    alert('Onboarding progress saved as draft.');
  }

  buildFeaturesList(): string[] {
    const list: string[] = [];
    if (!this.isDiningEstablishment() && this.featureBookings()) list.push('Bookings');
    if (this.isDiningEstablishment() && this.featureTableReservations()) list.push('Table Reservations');
    if (this.featureDining()) list.push('Dining');
    if (this.isDiningEstablishment() && this.featurePosBilling()) list.push('POS & Billing');
    if (this.isDiningEstablishment() && this.featureHappyHour()) list.push('Happy Hour');
    if (this.featureCrm()) list.push('CRM');
    if (this.featureAi()) list.push('AI');
    if (this.featureInventory()) list.push('Inventory');
    return list;
  }

  async runProvisioningSaga() {
    this.isProvisioning.set(true);
    this.provisioningError.set(null);

    const steps = this.sagaSteps().map((s) => ({ ...s, active: false, done: false }));
    this.sagaSteps.set([...steps]);

    const draft = this.dataService.saveDraft({
      id: `draft_${Date.now()}`,
      step: 4,
      hotelName: this.hotelName(),
      propertyType: this.propertyType(),
      country: this.country(),
      numberOfRooms: this.isDiningEstablishment() ? 0 : this.numberOfRooms(),
      numberOfTables: this.isDiningEstablishment() ? this.numberOfTables() : undefined,
      seatingCapacity: this.isDiningEstablishment() ? this.seatingCapacity() : undefined,
      isDiningOnly: this.isDiningEstablishment(),
      ownerEmail: this.ownerEmail(),
      subdomain: this.fullDomain(),
      plan: this.selectedPlan(),
      features: this.buildFeaturesList(),
      brand: {
        primaryColor: this.primaryColor(),
        accentColor: this.accentColor(),
        headlineFont: this.headlineFont(),
        bodyFont: this.bodyFont(),
        appearance: this.appearance(),
      },
      updatedAt: new Date().toISOString(),
    });

    try {
      for (let i = 0; i < steps.length - 1; i++) {
        steps[i] = { ...steps[i], active: true, done: false };
        this.sagaSteps.set([...steps]);
        await new Promise((r) => setTimeout(r, 250));
        steps[i] = { ...steps[i], active: false, done: true };
        this.sagaSteps.set([...steps]);
      }

      const lastIdx = steps.length - 1;
      steps[lastIdx] = { ...steps[lastIdx], active: true, done: false };
      this.sagaSteps.set([...steps]);

      const newTenant = await this.dataService.provisionTenant(draft.id);

      steps[lastIdx] = { ...steps[lastIdx], active: false, done: true };
      this.sagaSteps.set([...steps]);

      this.provisionedTenant.set(newTenant);
      this.provisionedTenantId.set(newTenant.id);
      this.isProvisioning.set(false);
      this.isProvisioned.set(true);
    } catch (err: any) {
      this.isProvisioning.set(false);
      const apiMsg =
        err?.body?.error?.message ||
        err?.message ||
        'Failed to provision tenant. Please verify details and try again.';
      this.provisioningError.set(apiMsg);
    }
  }
}
