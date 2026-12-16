export type RoomOperationalStatus =
  | 'available'
  | 'occupied'
  | 'cleaning'
  | 'maintenance'
  | 'out_of_order';

export interface RoomSummary {
  readonly id: string;
  readonly slug: string;
  readonly title: string;
  readonly pricePerNight: number;
  readonly area: number; // in m²
  readonly bed: string;
  readonly feature: string;
  readonly imageUrl: string;
  readonly imageAlt: string;
  readonly status?: RoomOperationalStatus;
  readonly statusDisplay?: string;
  readonly availableUnits?: number;
  readonly occupiedUnits?: number;
  readonly totalUnits?: number;
}
