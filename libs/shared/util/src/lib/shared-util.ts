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

/**
 * Formats compact monetary figures matching Figma tokens:
 * Lowercase 'k' (e.g. 'KES 428k') and uppercase 'M' (e.g. 'KES 2.84M').
 */
export function formatCompactMoney(
  amount: number,
  currency = 'KES'
): string {
  const abs = Math.abs(amount);
  let formatted = '';
  if (abs >= 1_000_000) {
    const millions = amount / 1_000_000;
    formatted = `${millions.toFixed(2).replace(/\.00$/, '')}M`;
  } else if (abs >= 1_000) {
    const thousands = amount / 1_000;
    formatted = `${thousands % 1 === 0 ? thousands.toFixed(0) : thousands.toFixed(1).replace(/\.0$/, '')}k`;
  } else {
    formatted = `${Math.round(amount)}`;
  }
  return `${currency} ${formatted}`;
}

/**
 * Shared pricing calculation utility driven by tenant tax and service charge rates.
 * Validated against Figma totals:
 * 28,000 * 3 * 1.16 = 97,440
 * 22,000 * 3 * 1.16 = 76,560
 * 3,000 * 1.16 = 3,480
 * 4,000 * 1.16 + 10% = 5,040
 */
export function calculateTotalWithTax(
  baseAmount: number,
  taxRate = 0.16,
  serviceChargeRate = 0
): number {
  const tax = baseAmount * taxRate;
  const serviceCharge = baseAmount * serviceChargeRate;
  return Math.round(baseAmount + tax + serviceCharge);
}

export function namespacedStorageKey(
  tenantId: string,
  userId: string,
  key: string
): string {
  return `${tenantId}:${userId}:${key}`;
}
