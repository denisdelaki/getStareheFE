import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  signal,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AdminDataService } from '@org/hotel-admin-data-access';
import { AuthService } from '@org/shared-auth';
import { SegmentedTabsComponent, type TabItem } from '@org/hotel-admin-ui';
import type { StaffRosterEmployee, TemporaryCredentials } from '@org/shared-types';

@Component({
  selector: 'lib-hotel-admin-feature-staff',
  standalone: true,
  imports: [CommonModule, FormsModule, SegmentedTabsComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './hotel-admin-feature-staff.html',
  styleUrl: './hotel-admin-feature-staff.css',
})
export class HotelAdminFeatureStaff {
  private readonly adminData = inject(AdminDataService);
  private readonly authService = inject(AuthService);

  readonly activeTab = signal<string>('directory');

  readonly tabs: TabItem[] = [
    { id: 'directory', label: 'Directory' },
    { id: 'shifts', label: 'Shifts' },
    { id: 'attendance', label: 'Attendance' },
    { id: 'tasks', label: 'Tasks' },
    { id: 'payroll', label: 'Payroll' },
  ];

  readonly days: string[] = (() => {
    const now = new Date();
    const dayOfWeek = now.getDay();
    const diffToMon = dayOfWeek === 0 ? -6 : 1 - dayOfWeek;
    const monday = new Date(now.getFullYear(), now.getMonth(), now.getDate() + diffToMon);
    return Array.from({ length: 7 }, (_, i) => {
      const d = new Date(monday.getTime() + i * 86400000);
      const wk = d.toLocaleDateString('en-US', { weekday: 'short' }).toUpperCase();
      return `${wk} ${String(d.getDate()).padStart(2, '0')}`;
    });
  })();

  readonly shifts = this.adminData.staffShifts;
  readonly roster = this.adminData.staffRoster;

  readonly totalMonthlyPayroll = computed(() =>
    this.roster().reduce((sum, emp) => sum + (Number(emp.monthlyPay) || 0), 0),
  );

  readonly canViewPayroll = computed(() => {
    return this.authService.hasPermission('payroll:read') || this.authService.hasPermission('*');
  });

  // Create employee modal state
  readonly createModalOpen = signal<boolean>(false);
  readonly createSubmitting = signal<boolean>(false);
  readonly createError = signal<string | null>(null);
  readonly newFirstName = signal<string>('');
  readonly newLastName = signal<string>('');
  readonly newEmail = signal<string>('');
  readonly newPhone = signal<string>('');
  readonly newRole = signal<string>('staff');

  // Temporary credentials modal state (shown on create or reset)
  readonly credentialsModalOpen = signal<boolean>(false);
  readonly credentialsModalTitle = signal<string>('');
  readonly credentialsLoading = signal<boolean>(false);
  readonly credentialsError = signal<string | null>(null);
  readonly activeCredentials = signal<TemporaryCredentials | null>(null);
  readonly copiedField = signal<'email' | 'password' | null>(null);

  onTabChange(tabId: string): void {
    this.activeTab.set(tabId);
  }

  openCreateModal(): void {
    this.newFirstName.set('');
    this.newLastName.set('');
    this.newEmail.set('');
    this.newPhone.set('');
    this.newRole.set('staff');
    this.createError.set(null);
    this.createModalOpen.set(true);
  }

  closeCreateModal(): void {
    this.createModalOpen.set(false);
    this.createError.set(null);
  }

  async submitCreateEmployee(): Promise<void> {
    if (this.createSubmitting() || !this.newEmail().trim() || !this.newFirstName().trim()) {
      return;
    }

    this.createSubmitting.set(true);
    this.createError.set(null);

    try {
      const { employee, credentials } = await this.adminData.createEmployee({
        firstName: this.newFirstName().trim(),
        lastName: this.newLastName().trim(),
        email: this.newEmail().trim(),
        phone: this.newPhone().trim() || undefined,
        role: this.newRole(),
      });
      this.createModalOpen.set(false);
      this.credentialsModalTitle.set(`Employee Credentials · ${employee.name}`);
      this.activeCredentials.set(credentials);
      this.credentialsError.set(null);
      this.credentialsLoading.set(false);
      this.credentialsModalOpen.set(true);
    } catch (err: any) {
      this.createError.set(
        err?.body?.error?.message || err?.message || 'Failed to create employee account.'
      );
    } finally {
      this.createSubmitting.set(false);
    }
  }

  async resetEmployeePassword(employee: StaffRosterEmployee): Promise<void> {
    this.credentialsModalTitle.set(`Reset Password · ${employee.name}`);
    this.activeCredentials.set(null);
    this.credentialsError.set(null);
    this.credentialsLoading.set(true);
    this.credentialsModalOpen.set(true);

    try {
      const credentials = await this.adminData.resetEmployeePassword(
        employee.id,
        'Tenant admin password reset'
      );
      this.activeCredentials.set(credentials);
    } catch (err: any) {
      this.credentialsError.set(
        err?.body?.error?.message || err?.message || 'Failed to reset employee password.'
      );
    } finally {
      this.credentialsLoading.set(false);
    }
  }

  copyCredential(value: string, field: 'email' | 'password'): void {
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      void navigator.clipboard.writeText(value);
      this.copiedField.set(field);
      setTimeout(() => this.copiedField.set(null), 2000);
    }
  }

  closeCredentialsModal(): void {
    this.credentialsModalOpen.set(false);
    this.activeCredentials.set(null);
    this.credentialsError.set(null);
  }
}
