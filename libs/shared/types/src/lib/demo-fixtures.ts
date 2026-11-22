import type { DiningOrder } from './dining-order.model.js';
import type { StayBooking } from './stay-booking.model.js';

/**
 * Demo data matching the Figma sample screens. Replaced by the generated API
 * client once the backend is available.
 */
export const DEMO_DINING_ORDER: DiningOrder = {
  id: 'SH-1048',
  lines: [
    {
      id: 'grilled-catch',
      name: 'Swahili grilled catch',
      summaryName: 'Grilled catch',
      quantity: 1,
      unitPrice: 2400,
    },
    {
      id: 'garden-bowl',
      name: 'Garden harvest bowl',
      summaryName: 'Garden bowl',
      quantity: 1,
      unitPrice: 1600,
    },
  ],
  deliveryMode: 'Room delivery',
  deliveryLocation: 'Suite 204',
  instructions: 'No peanuts. Sauce on the side.',
  taxRate: 0.16,
  tipRate: 0.1,
  imageUrl: '/assets/images/dining/grilled-catch.webp',
  imageAlt: 'Grilled coastal catch with lime and a fresh tomato salsa',
  status: 'preparing',
  etaMinMinutes: 15,
  etaMaxMinutes: 20,
};

export const DEMO_STAY_BOOKING: StayBooking = {
  reference: 'SH-2026-0482',
  roomTitle: 'The Ocean Suite',
  roomSlug: 'the-ocean-suite',
  adults: 2,
  checkIn: '2026-11-20T14:00:00+03:00',
  checkOut: '2026-11-23T11:00:00+03:00',
  nights: 3,
  amountPaid: 97440,
  cardBrand: 'Visa',
  cardLast4: '4242',
  imageUrl: '/assets/images/booking/ocean-suite-confirmed.webp',
  imageAlt: 'The Ocean Suite with a canopy bed opening onto a sea-facing terrace',
};
