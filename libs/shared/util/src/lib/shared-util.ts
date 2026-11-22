export function sharedUtil(): string {
  return 'shared-util';
}

export function formatMoney(
  amount: number,
  currency = 'KES',
  locale = 'en-KE'
): string {
  if (currency === 'KES') {
    return `KES ${Math.round(amount).toLocaleString('en-US')}`;
  }
  try {
    return new Intl.NumberFormat(locale, {
      style: 'currency',
      currency,
      maximumFractionDigits: 0,
    }).format(amount);
  } catch {
    return `${currency} ${amount.toLocaleString()}`;
  }
}

export function namespacedStorageKey(
  tenantId: string,
  userId: string,
  key: string
): string {
  return `${tenantId}:${userId}:${key}`;
}
