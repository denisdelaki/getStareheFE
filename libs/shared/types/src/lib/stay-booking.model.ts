export interface StayBooking {
  readonly reference: string;
  readonly accessToken?: string;
  readonly roomTitle: string;
  readonly roomSlug: string;
  readonly adults: number;
  /** ISO 8601 with offset. */
  readonly checkIn: string;
  readonly checkOut: string;
  readonly nights: number;
  readonly amountPaid: number;
  readonly cardBrand: string;
  readonly cardLast4: string;
  readonly imageUrl: string;
  readonly imageAlt: string;
}
