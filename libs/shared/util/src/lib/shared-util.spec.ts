import {
  calculateTotalWithTax,
  formatCompactMoney,
  formatMoney,
  namespacedStorageKey,
  sharedUtil,
} from './shared-util.js';

describe('sharedUtil', () => {
  it('should work', () => {
    expect(sharedUtil()).toEqual('shared-util');
  });

  describe('formatCompactMoney', () => {
    it('formats thousands with lowercase k', () => {
      expect(formatCompactMoney(428000)).toBe('KES 428k');
      expect(formatCompactMoney(25400)).toBe('KES 25.4k');
    });

    it('formats millions with uppercase M', () => {
      expect(formatCompactMoney(2840000)).toBe('KES 2.84M');
      expect(formatCompactMoney(8620000)).toBe('KES 8.62M');
      expect(formatCompactMoney(6840000)).toBe('KES 6.84M');
      expect(formatCompactMoney(1840000)).toBe('KES 1.84M');
    });
  });

  describe('calculateTotalWithTax', () => {
    it('reconciles stay prices with 16% VAT', () => {
      // Ocean suite: 28,000 * 3 nights * 1.16
      expect(calculateTotalWithTax(28000 * 3, 0.16)).toBe(97440);
      // Garden retreat: 22,000 * 3 nights * 1.16
      expect(calculateTotalWithTax(22000 * 3, 0.16)).toBe(76560);
      // Breakfast: 3,000 * 1.16
      expect(calculateTotalWithTax(3000, 0.16)).toBe(3480);
    });

    it('reconciles dining order with 16% VAT and 10% service charge', () => {
      // 4,000 base + 16% tax + 10% service charge = 5,040
      expect(calculateTotalWithTax(4000, 0.16, 0.1)).toBe(5040);
    });
  });

  describe('namespacedStorageKey', () => {
    it('creates tenant:user:key namespaced keys', () => {
      expect(namespacedStorageKey('tenant-starehe', 'usr_grace', 'kitchen_sound')).toBe(
        'tenant-starehe:usr_grace:kitchen_sound',
      );
    });
  });
});

