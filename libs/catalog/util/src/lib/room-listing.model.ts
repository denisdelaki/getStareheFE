import type { RoomSummary } from './room-summary.model.js';

export type RoomAvailability = 'available' | 'limited' | 'sold-out';

export interface RoomListing extends RoomSummary {
  readonly amenities: readonly string[];
  readonly availability: RoomAvailability;
}
