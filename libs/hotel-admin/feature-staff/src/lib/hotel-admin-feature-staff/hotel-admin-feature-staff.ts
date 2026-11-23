import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  signal,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { AdminDataService } from '@org/hotel-admin-data-access';
import { AuthService } from '@org/shared-auth';
import { SegmentedTabsComponent, type TabItem } from '@org/hotel-admin-ui';

@Component({
  selector: 'lib-hotel-admin-feature-staff',
  standalone: true,
  imports: [CommonModule, SegmentedTabsComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './hotel-admin-feature-staff.html',
  styleUrl: './hotel-admin-feature-staff.css',
})
export class HotelAdminFeatureStaff {
  private readonly adminData = inject(AdminDataService);
  private readonly authService = inject(AuthService);

  readonly activeTab = signal<string>('shifts');

  readonly tabs: TabItem[] = [
    { id: 'directory', label: 'Directory' },
    { id: 'shifts', label: 'Shifts' },
    { id: 'attendance', label: 'Attendance' },
    { id: 'tasks', label: 'Tasks' },
    { id: 'payroll', label: 'Payroll' },
  ];

  readonly days = ['MON 16', 'TUE 17', 'WED 18', 'THU 19', 'FRI 20', 'SAT 21', 'SUN 22'];

  readonly shifts = this.adminData.staffShifts;
  readonly roster = this.adminData.staffRoster;

  readonly canViewPayroll = computed(() => {
    return this.authService.hasPermission('payroll:read') || this.authService.hasPermission('*');
  });

  onTabChange(tabId: string): void {
    this.activeTab.set(tabId);
  }
}
