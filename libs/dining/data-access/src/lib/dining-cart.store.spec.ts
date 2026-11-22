import { TestBed } from '@angular/core/testing';
import { DiningCartStore } from './dining-cart.store';
import { MOCK_DINING_ITEMS } from './dining-menu.api';

describe('DiningCartStore', () => {
  let store: DiningCartStore;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [DiningCartStore],
    });
    store = TestBed.inject(DiningCartStore);
  });

  it('initializes with the 2 Figma default items (total KES 5,040)', () => {
    expect(store.itemCount()).toBe(2);
    expect(store.subtotal()).toBe(4000); // 2400 + 1600
    expect(store.taxes()).toBe(640); // 16% of 4000
    expect(store.tip()).toBe(400); // 10% of 4000
    expect(store.total()).toBe(5040);
    expect(store.specialInstructions()).toBe(
      'No peanuts, please. Sauce on the side.'
    );
    expect(store.roomNumber()).toBe('Suite 204');
  });

  it('updates quantity and recalculates totals correctly', () => {
    store.updateQuantity('dish-1', 2); // 2 * 2400 = 4800, dish-2: 1600 => subtotal 6400
    expect(store.subtotal()).toBe(6400);
    expect(store.taxes()).toBe(1024);
    expect(store.tip()).toBe(640);
    expect(store.total()).toBe(8064);
  });

  it('removes item when quantity reaches zero', () => {
    store.updateQuantity('dish-1', 0);
    expect(store.itemCount()).toBe(1);
    expect(store.items().some((i) => i.item.id === 'dish-1')).toBe(false);
  });
});
