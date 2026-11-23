import { Injectable, computed, inject } from '@angular/core';
import { CapabilityService } from './capability.service';
import { TenantConfigService } from './tenant-config.service';

@Injectable({ providedIn: 'root' })
export class TerminologyService {
  private readonly capabilityService = inject(CapabilityService);
  private readonly tenantConfigService = inject(TenantConfigService);

  private readonly isDiningOnly = this.capabilityService.isDiningOnly;
  private readonly tenant = this.tenantConfigService.tenant;

  readonly propertyNoun = computed(() => {
    if (this.isDiningOnly()) {
      const bt = this.tenant().businessType;
      if (bt === 'cafe') return 'café';
      if (bt === 'bar') return 'bar';
      return 'restaurant';
    }
    return 'hotel';
  });

  readonly propertyNounCapitalized = computed(() => {
    const noun = this.propertyNoun();
    return noun.charAt(0).toUpperCase() + noun.slice(1);
  });

  readonly unitNoun = computed(() => (this.isDiningOnly() ? 'table' : 'room'));
  readonly unitNounCapitalized = computed(() => (this.isDiningOnly() ? 'Table' : 'Room'));
  readonly unitsNoun = computed(() => (this.isDiningOnly() ? 'tables' : 'rooms'));
  readonly unitsNounCapitalized = computed(() => (this.isDiningOnly() ? 'Tables' : 'Rooms'));

  readonly customerNoun = computed(() => (this.isDiningOnly() ? 'diner' : 'guest'));
  readonly customerNounCapitalized = computed(() => (this.isDiningOnly() ? 'Diner' : 'Guest'));

  readonly bookingAction = computed(() => (this.isDiningOnly() ? 'Book a table' : 'Reserve a stay'));
  readonly bookingsTitle = computed(() => (this.isDiningOnly() ? 'Reservations' : 'Bookings'));

  readonly orderLocationPrefix = computed(() => (this.isDiningOnly() ? 'Table' : 'Suite'));
  readonly backLinkText = computed(() =>
    this.isDiningOnly() ? `Back to ${this.propertyNoun()} ↗` : 'Back to hotel ↗'
  );

  readonly overviewSubtitle = computed(() =>
    this.isDiningOnly() ? 'Your restaurant at a glance' : 'Your property at a glance'
  );

  readonly primaryMetricLabel = computed(() =>
    this.isDiningOnly() ? 'TABLE OCCUPANCY' : 'OCCUPANCY'
  );

  readonly rateMetricLabel = computed(() =>
    this.isDiningOnly() ? 'AVG SPEND / COVER' : 'AVERAGE DAILY RATE'
  );

  readonly arrivalsSectionTitle = computed(() =>
    this.isDiningOnly() ? "Today's reservations" : "Today's arrivals"
  );
}
