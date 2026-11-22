import { DEMO_DINING_ORDER } from './demo-fixtures.js';
import { priceOrder } from './dining-order.model.js';

describe('priceOrder', () => {
  it('prices the demo order to match the design (4,000 + 640 tax + 400 tip)', () => {
    expect(priceOrder(DEMO_DINING_ORDER)).toEqual({
      subtotal: 4000,
      taxes: 640,
      tip: 400,
      total: 5040,
    });
  });

  it('rounds taxes and tip to whole shillings', () => {
    const totals = priceOrder({
      lines: [{ id: 'x', name: 'x', summaryName: 'x', quantity: 3, unitPrice: 333 }],
      taxRate: 0.16,
      tipRate: 0.1,
    });
    expect(totals).toEqual({ subtotal: 999, taxes: 160, tip: 100, total: 1259 });
  });
});
