export const TENANT_CAPABILITIES = [
  { id: 'lodging', label: 'Bookings' },
  { id: 'dining', label: 'Dining' },
  { id: 'experiences', label: 'Experiences' },
  { id: 'loyalty', label: 'Loyalty' },
  { id: 'crm', label: 'CRM' },
  { id: 'aiConcierge', label: 'AI Concierge' },
  { id: 'favorites', label: 'Favorites' },
  { id: 'tableReservations', label: 'Table Reservations' },
  { id: 'qrTableOrdering', label: 'QR Table Ordering' },
  { id: 'posQuickBilling', label: 'POS Quick Billing' },
  { id: 'happyHourOffers', label: 'Happy Hour Offers' },
  { id: 'splitBill', label: 'Split Bill' },
  { id: 'printerRouting', label: 'Printer Routing' },
] as const;

export function getCapabilityError(body: unknown): string {
  if (!body || typeof body !== 'object' || !('error' in body)) return '';
  const error = body.error;
  if (!error || typeof error !== 'object') return '';
  if ('fields' in error && Array.isArray(error.fields) && error.fields.length) {
    const field = error.fields[0];
    if (field && typeof field.message === 'string') return field.message;
  }
  return 'message' in error && typeof error.message === 'string' ? error.message : '';
}
