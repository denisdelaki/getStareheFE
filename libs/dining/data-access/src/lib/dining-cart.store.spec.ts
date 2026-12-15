import { TestBed } from '@angular/core/testing';
import { DiningCartStore } from './dining-cart.store';
import { DiningMenuItem } from './dining-menu.model';

const TEST_ITEM_1: DiningMenuItem = {
  id: 'dish-1',
  title: 'Swahili grilled catch',
  category: 'Lunch',
  tags: ['HALAL'],
  description: 'Fresh reef fish',
  price: 2400,
  imageUrl: '/assets/images/home/experience-dining.jpg',
  imageAlt: 'Swahili grilled catch',
  serves: 1,
  prepTimeMinutes: 20,
  allergens: ['Fish'],
};

const TEST_ITEM_2: DiningMenuItem = {
  id: 'dish-2',
  title: 'Garden harvest bowl',
  category: 'Lunch',
  tags: ['VEGAN'],
  description: 'Quinoa bowl',
  price: 1600,
  imageUrl: '/assets/images/home/room-garden-retreat.jpg',
  imageAlt: 'Garden harvest bowl',
  serves: 1,
  prepTimeMinutes: 15,
  allergens: ['Sesame'],
};

describe('DiningCartStore', () => {
  let store: DiningCartStore;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [DiningCartStore],
    });
    store = TestBed.inject(DiningCartStore);
  });

  it('initializes empty without mock items', () => {
    expect(store.itemCount()).toBe(0);
    expect(store.subtotal()).toBe(0);
    expect(store.taxes()).toBe(0);
    expect(store.tip()).toBe(0);
    expect(store.total()).toBe(0);
  });

  it('adds items, updates quantity, and recalculates totals correctly', () => {
    store.addItem(TEST_ITEM_1, 1);
    store.addItem(TEST_ITEM_2, 1);
    expect(store.itemCount()).toBe(2);
    expect(store.subtotal()).toBe(4000); // 2400 + 1600
    expect(store.taxes()).toBe(640);
    expect(store.tip()).toBe(400);
    expect(store.total()).toBe(5040);

    store.updateQuantity('dish-1', 2);
    expect(store.subtotal()).toBe(6400); // 2*2400 + 1600
    expect(store.taxes()).toBe(1024);
    expect(store.tip()).toBe(640);
    expect(store.total()).toBe(8064);
  });

  it('removes item when quantity reaches zero', () => {
    store.addItem(TEST_ITEM_1, 1);
    store.addItem(TEST_ITEM_2, 1);
    store.updateQuantity('dish-1', 0);
    expect(store.itemCount()).toBe(1);
    expect(store.items().some((i) => i.item.id === 'dish-1')).toBe(false);
  });
});
