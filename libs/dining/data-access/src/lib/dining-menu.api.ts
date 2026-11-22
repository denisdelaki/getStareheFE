import { Injectable, InjectionToken, Provider } from '@angular/core';
import { Observable, of } from 'rxjs';
import { DiningMenuItem } from './dining-menu.model';

export const MOCK_DINING_ITEMS: readonly DiningMenuItem[] = [
  {
    id: 'dish-1',
    title: 'Swahili grilled catch',
    category: 'Lunch',
    tags: ['HALAL', 'GLUTEN-FREE'],
    description: 'Fresh reef fish, coconut rice, kachumbari.',
    price: 2400,
    imageUrl: '/assets/images/home/experience-dining.jpg',
    imageAlt: 'Swahili grilled catch with lime wedge, coconut rice, and kachumbari',
    serves: 1,
    prepTimeMinutes: 20,
    allergens: ['Fish'],
  },
  {
    id: 'dish-2',
    title: 'Garden harvest bowl',
    category: 'Lunch',
    tags: ['VEGAN', 'GLUTEN-FREE'],
    description: 'Quinoa, roasted vegetables, tahini dressing.',
    price: 1600,
    imageUrl: '/assets/images/home/room-garden-retreat.jpg',
    imageAlt: 'Garden harvest bowl loaded with quinoa, vibrant avocado, and tahini dressing',
    serves: 1,
    prepTimeMinutes: 15,
    allergens: ['Sesame'],
  },
  {
    id: 'dish-3',
    title: 'Coastal sharing table',
    category: 'Lunch',
    tags: ['HALAL', 'SERVES 2'],
    description: 'Grilled prawns, catch of the day, two sides.',
    price: 5200,
    imageUrl: '/assets/images/home/experience-ocean.jpg',
    imageAlt: 'Coastal sharing feast with grilled prawns, whole fish, and Swahili sides',
    serves: 2,
    prepTimeMinutes: 30,
    allergens: ['Shellfish', 'Fish'],
  },
  {
    id: 'dish-4',
    title: 'Chargrilled king prawns',
    category: 'Lunch',
    tags: ['HALAL', 'SPICY'],
    description: 'Garlic, lime, coconut rice, coastal chili.',
    price: 2800,
    imageUrl: '/assets/images/home/experience-dining.jpg',
    imageAlt: 'Chargrilled jumbo king prawns with charred lime and fiery coastal dipping sauce',
    serves: 1,
    prepTimeMinutes: 20,
    allergens: ['Shellfish'],
  },
  {
    id: 'dish-5',
    title: 'Coconut garden curry',
    category: 'Lunch',
    tags: ['VEGAN', 'GLUTEN-FREE'],
    description: 'Seasonal greens, coconut milk, fragrant rice.',
    price: 1800,
    imageUrl: '/assets/images/home/room-garden-retreat.jpg',
    imageAlt: 'Fragrant golden coconut curry with seasonal baby greens and basmati rice',
    serves: 1,
    prepTimeMinutes: 20,
    allergens: [],
  },
  {
    id: 'dish-6',
    title: "The chef's coastal combo",
    category: 'Lunch',
    tags: ['HALAL', 'SERVES 2'],
    description: 'Fresh catch, grilled prawns, and two sides.',
    price: 5600,
    imageUrl: '/assets/images/home/experience-ocean.jpg',
    imageAlt: "Chef's grand coastal platter with grilled catch and king prawns",
    serves: 2,
    prepTimeMinutes: 30,
    allergens: ['Fish', 'Shellfish'],
  },
  {
    id: 'dish-7',
    title: 'Tropical breakfast bowl',
    category: 'Breakfast',
    tags: ['VEGAN', 'GLUTEN-FREE'],
    description: 'Diani mango, passionfruit curd, chia seed pudding, toasted coconut.',
    price: 1400,
    imageUrl: '/assets/images/home/room-garden-retreat.jpg',
    imageAlt: 'Tropical fruit chia seed breakfast bowl',
    serves: 1,
    prepTimeMinutes: 10,
    allergens: [],
  },
  {
    id: 'dish-8',
    title: 'Fresh young coconut',
    category: 'Drinks',
    tags: ['VEGAN', 'HYDRATION'],
    description: 'Locally harvested Madafu coconut water served chilled in the shell.',
    price: 400,
    imageUrl: '/assets/images/home/hero-coastal-sanctuary.jpg',
    imageAlt: 'Chilled young coconut with straw',
    serves: 1,
    prepTimeMinutes: 5,
    allergens: [],
  },
];

export abstract class DiningMenuApi {
  abstract getItems(category?: string): Observable<readonly DiningMenuItem[]>;
  abstract getItemById(id: string): Observable<DiningMenuItem | null>;
}

@Injectable({
  providedIn: 'root',
})
export class MockDiningMenuApi implements DiningMenuApi {
  getItems(category?: string): Observable<readonly DiningMenuItem[]> {
    if (!category || category === 'Lunch') {
      // By default Lunch is selected in Figma
      return of(MOCK_DINING_ITEMS.filter((i) => i.category === (category || 'Lunch')));
    }
    const filtered = MOCK_DINING_ITEMS.filter((i) => i.category === category);
    return of(filtered.length > 0 ? filtered : MOCK_DINING_ITEMS.slice(0, 6));
  }

  getItemById(id: string): Observable<DiningMenuItem | null> {
    const item = MOCK_DINING_ITEMS.find((i) => i.id === id) ?? null;
    return of(item);
  }
}

export const DINING_MENU_API = new InjectionToken<DiningMenuApi>('DINING_MENU_API', {
  providedIn: 'root',
  factory: () => new MockDiningMenuApi(),
});

export function provideDiningMenuApi(impl = MockDiningMenuApi): Provider {
  return {
    provide: DINING_MENU_API,
    useClass: impl,
  };
}
