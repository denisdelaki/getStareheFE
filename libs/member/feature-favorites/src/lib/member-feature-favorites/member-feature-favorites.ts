import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MemberStoreService } from '@org/member-data-access';
import { SegmentedTabsComponent } from '@org/member-ui';
import { TenantConfigService } from '@org/shared-tenant';

@Component({
  selector: 'lib-member-feature-favorites',
  standalone: true,
  imports: [CommonModule, SegmentedTabsComponent],
  templateUrl: './member-feature-favorites.html',
  styleUrl: './member-feature-favorites.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MemberFeatureFavorites {
  private readonly memberStore = inject(MemberStoreService);
  private readonly tenantConfigService = inject(TenantConfigService);

  readonly tenant = this.tenantConfigService.tenant;
  readonly favorites = this.memberStore.favorites;
  readonly activeTab = signal<'Saved stays' | 'Saved experiences' | 'Saved comparisons'>('Saved stays');

  readonly filteredItems = computed(() => {
    const tab = this.activeTab();
    if (tab === 'Saved stays') {
      return this.favorites().filter((f) => f.category === 'stays');
    }
    if (tab === 'Saved experiences') {
      return this.favorites().filter((f) => f.category === 'experiences');
    }
    return this.favorites().filter((f) => f.category === 'comparisons');
  });

  onTabChange(tab: string): void {
    this.activeTab.set(tab as 'Saved stays' | 'Saved experiences' | 'Saved comparisons');
  }

  removeFavorite(id: string): void {
    this.memberStore.removeFavorite(id);
  }
}
