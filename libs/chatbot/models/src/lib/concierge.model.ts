export type ConciergeSender = 'concierge' | 'guest';

export interface ConciergeRoomOffer {
  readonly slug: string;
  readonly title: string;
  readonly guests: number;
  readonly nights: number;
  /** Total in KES including taxes. */
  readonly totalIncludingTaxes: number;
  readonly imageUrl: string;
  readonly imageAlt: string;
}

interface ConciergeMessageBase {
  readonly id: string;
  readonly sender: ConciergeSender;
  readonly text: string;
}

export interface ConciergeTextMessage extends ConciergeMessageBase {
  readonly kind: 'text';
}

export interface ConciergeOfferMessage extends ConciergeMessageBase {
  readonly kind: 'offer';
  readonly offer: ConciergeRoomOffer;
}

export type ConciergeMessage = ConciergeTextMessage | ConciergeOfferMessage;

export interface ConciergeQuickAction {
  readonly id: string;
  readonly label: string;
}
