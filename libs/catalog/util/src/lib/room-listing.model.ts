import type { RoomOperationalStatus, RoomSummary } from './room-summary.model.js';

export type RoomAvailability = 'available' | 'limited' | 'sold-out';

export interface RoomUnitStatusItem {
  readonly id: string;
  readonly roomNumber: string;
  readonly floor: string;
  readonly status: RoomOperationalStatus;
  readonly statusDisplay: string;
  readonly images?: readonly string[];
}

export interface RoomListing extends RoomSummary {
  readonly amenities: readonly string[];
  readonly availability: RoomAvailability;
}

export interface RoomGalleryImage {
  readonly url: string;
  readonly alt: string;
  readonly caption?: string;
}

export interface RoomPolicies {
  readonly checkInTime: string;
  readonly checkOutTime: string;
  readonly cancellation: string;
  readonly smoking: string;
  readonly pets: string;
}

export interface RoomDetail extends RoomListing {
  readonly description: string;
  readonly fullDescription?: string;
  readonly view: string;
  readonly capacity: {
    readonly adults: number;
    readonly children: number;
    readonly totalGuests: number;
  };
  readonly galleryImages: readonly RoomGalleryImage[];
  readonly highlights: readonly string[];
  readonly policies: RoomPolicies;
  readonly priceBreakdown: {
    readonly nightlyRate: number;
    readonly taxRate: number;
  };
  readonly rooms?: readonly RoomUnitStatusItem[];
}
