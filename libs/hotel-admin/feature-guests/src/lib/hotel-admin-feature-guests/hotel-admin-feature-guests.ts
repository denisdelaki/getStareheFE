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
import { SegmentedTabsComponent, type TabItem } from '@org/hotel-admin-ui';

@Component({
  selector: 'lib-hotel-admin-feature-guests',
  standalone: true,
  imports: [CommonModule, FormsModule, SegmentedTabsComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './hotel-admin-feature-guests.html',
  styleUrl: './hotel-admin-feature-guests.css',
})
export class HotelAdminFeatureGuests {
  private readonly adminData = inject(AdminDataService);

  readonly activeTab = signal<string>('all');
  readonly searchQuery = signal<string>('');
  readonly selectedGuestEmail = signal<string>('');

  readonly tabs: TabItem[] = [
    { id: 'all', label: 'All guests' },
    { id: 'gold', label: 'Gold members' },
    { id: 'returning', label: 'Returning' },
    { id: 'corporate', label: 'Corporate' },
  ];

  readonly rawGuests = this.adminData.guests;

  // Normalized guest view items matching both raw guest items and domain models
  readonly normalizedGuests = computed(() => {
    return this.rawGuests().map((g) => {
      const gAny = g as unknown as Record<string, unknown>;
      const totalSpend = Number(gAny['lifetimeValue'] ?? gAny['totalSpend'] ?? 0);
      const segment = String(gAny['segment'] ?? gAny['tier'] ?? 'Guest');
      const stays = String(gAny['stays'] ?? `${gAny['totalStays'] ?? 0} stays`);
      const preferences = String(gAny['preferences'] ?? gAny['preferencesSummary'] ?? '');
      const country = String(gAny['country'] ?? '');
      const email = String(gAny['email'] ?? '');
      const nextVisit = String(gAny['nextVisit'] ?? gAny['lastStay'] ?? '—');
      const nextVisitDetails = String(gAny['nextVisitDetails'] ?? '');
      const notes = String(gAny['notes'] ?? '');
      const points = Number(gAny['loyaltyPoints'] ?? gAny['points'] ?? 0);

      return {
        id: String(gAny['id'] ?? email),
        name: g.name,
        email,
        country,
        segment,
        isGold: segment.toLowerCase().includes('gold'),
        isReturning:
          segment.toLowerCase().includes('returning') || segment.toLowerCase().includes('gold'),
        stays,
        totalSpend,
        points,
        nextVisit,
        nextVisitDetails,
        preferences,
        notes,
      };
    });
  });

  readonly returningGuestsCount = computed(
    () => this.normalizedGuests().filter((g) => g.isReturning).length,
  );

  readonly filteredGuests = computed(() => {
    let list = this.normalizedGuests();
    const tab = this.activeTab();
    if (tab === 'gold') {
      list = list.filter((g) => g.isGold);
    } else if (tab === 'returning') {
      list = list.filter((g) => g.segment.toLowerCase().includes('returning') || g.isGold);
    } else if (tab === 'corporate') {
      list = list.filter((g) => g.segment.toLowerCase().includes('corporate'));
    }

    const q = this.searchQuery().toLowerCase().trim();
    if (q) {
      list = list.filter(
        (g) =>
          g.name.toLowerCase().includes(q) ||
          g.email.toLowerCase().includes(q) ||
          g.preferences.toLowerCase().includes(q),
      );
    }
    return list;
  });

  readonly selectedGuest = computed(() => {
    const list = this.normalizedGuests();
    return list.find((g) => g.email === this.selectedGuestEmail()) || list[0] || null;
  });

  onTabChange(tabId: string): void {
    this.activeTab.set(tabId);
  }

  selectGuest(email: string): void {
    this.selectedGuestEmail.set(email);
  }

  // Add Guest Form state
  readonly addGuestModalOpen = signal<boolean>(false);
  readonly newGuestName = signal<string>('');
  readonly newGuestEmail = signal<string>('');
  readonly newGuestCountry = signal<string>('Kenya');
  readonly newGuestTier = signal<'Member' | 'Gold member' | 'Returning' | 'Corporate'>('Member');
  readonly newGuestPreferences = signal<string>('');
  readonly newGuestNotes = signal<string>('');

  openAddGuestModal(): void {
    this.newGuestName.set('');
    this.newGuestEmail.set('');
    this.newGuestCountry.set('Kenya');
    this.newGuestTier.set('Member');
    this.newGuestPreferences.set('');
    this.newGuestNotes.set('');
    this.addGuestModalOpen.set(true);
  }

  closeAddGuestModal(): void {
    this.addGuestModalOpen.set(false);
  }

  submitAddGuest(): void {
    const name = this.newGuestName().trim();
    if (!name) return;

    const email = this.newGuestEmail().trim() || `${name.toLowerCase().replace(/\s+/g, '.')}@example.com`;
    const created = this.adminData.createGuest({
      name,
      country: this.newGuestCountry(),
      lifetimeValue: 0,
      stays: '1 stay',
      nextVisit: 'Upcoming',
      nextVisitDetails: 'Registration completed',
      preferences: this.newGuestPreferences().trim() || 'No specific preferences',
      segment: this.newGuestTier(),
      email,
      marketingConsent: true,
    });

    this.selectedGuestEmail.set(created.email || email);
    this.closeAddGuestModal();
  }
}
