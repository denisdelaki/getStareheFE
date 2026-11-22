export type DiningCategory = 'Breakfast' | 'Lunch' | 'Dinner' | 'Drinks' | 'Combos';

export interface DiningMenuItem {
  readonly id: string;
  readonly title: string;
  readonly category: DiningCategory;
  readonly tags: readonly string[]; // e.g. ['HALAL', 'GLUTEN-FREE']
  readonly description: string;
  readonly price: number; // in KES
  readonly imageUrl: string;
  readonly imageAlt: string;
  readonly calories?: number;
  readonly prepTimeMinutes?: number;
  readonly serves?: number;
  readonly allergens?: readonly string[];
}

export interface DiningCartItem {
  readonly item: DiningMenuItem;
  quantity: number;
}
