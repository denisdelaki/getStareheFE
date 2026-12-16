import { Injectable, InjectionToken, Provider } from '@angular/core';
import { Observable, from, of } from 'rxjs';
import { map, catchError } from 'rxjs/operators';
import { ApiService } from '@org/shared-api-client';
import { DiningMenuItem } from './dining-menu.model';

export abstract class DiningMenuApi {
  abstract getItems(category?: string): Observable<readonly DiningMenuItem[]>;
  abstract getItemById(id: string): Observable<DiningMenuItem | null>;
}

@Injectable({
  providedIn: 'root',
})
export class HttpDiningMenuApi implements DiningMenuApi {
  getItems(category?: string): Observable<readonly DiningMenuItem[]> {
    return from(ApiService.apiV1PublicDiningMenuList()).pipe(
      map((res: any) => {
        const categories = Array.isArray(res)
          ? res
          : (res?.items || res?.results || res?.categories || []);
        const allItems: DiningMenuItem[] = [];
        for (const cat of categories) {
          // Support both PublicMenuCategory[] ({ name, items }) and nested menu objects ({ categories: [...] })
          const nestedCats = Array.isArray(cat?.categories) ? cat.categories : [cat];
          for (const c of nestedCats) {
            const catName = c?.name || '';
            if (category && category !== 'All' && catName.toLowerCase() !== category.toLowerCase()) {
              continue;
            }
            for (const item of c?.items || []) {
              if (item.isAvailable === false) continue;
              allItems.push({
                id: item.id,
                title: item.name || item.title || '',
                category: catName,
                tags: Array.isArray(item.dietaryTags) ? item.dietaryTags : [],
                description: item.description || '',
                price: item.priceMinor != null ? Math.round(item.priceMinor / 100) : Number(item.price ?? 0),
                imageUrl: item.imageUrl || '',
                imageAlt: item.imageAlt || item.name || '',
                serves: item.serves || 1,
                prepTimeMinutes: item.prepTimeMinutes || 15,
                allergens: Array.isArray(item.allergens) ? item.allergens : [],
              });
            }
          }
        }
        return allItems;
      }),
      catchError(() => of([]))
    );
  }

  getItemById(id: string): Observable<DiningMenuItem | null> {
    return this.getItems().pipe(
      map((items) => items.find((i) => i.id === id) ?? null)
    );
  }
}

export const DINING_MENU_API = new InjectionToken<DiningMenuApi>('DINING_MENU_API', {
  providedIn: 'root',
  factory: () => new HttpDiningMenuApi(),
});

export function provideDiningMenuApi(impl: new () => DiningMenuApi = HttpDiningMenuApi): Provider {
  return {
    provide: DINING_MENU_API,
    useClass: impl,
  };
}
