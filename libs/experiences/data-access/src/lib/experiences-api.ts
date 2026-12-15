import { Injectable, InjectionToken, Provider } from '@angular/core';
import { Observable, from, of } from 'rxjs';
import { map, catchError } from 'rxjs/operators';
import { ApiService } from '@org/shared-api-client';
import { ExperienceItem } from './experiences.model';

export abstract class ExperiencesApi {
  abstract getAll(): Observable<readonly ExperienceItem[]>;
  abstract getByCategory(category: string): Observable<readonly ExperienceItem[]>;
  abstract getBySlug(slug: string): Observable<ExperienceItem | null>;
}

function toExperienceItem(item: any): ExperienceItem {
  const priceKes =
    item.priceKes != null
      ? Number(item.priceKes)
      : item.priceMinor != null
        ? Math.round(item.priceMinor / 100)
        : Number(item.price ?? 0);

  return {
    id: item.id,
    slug: item.slug || item.id,
    title: item.title || item.name || '',
    category: item.category || '',
    tag: item.tag || '',
    headline: item.headline || item.title || '',
    description: item.shortDescription || item.description || '',
    fullDescription: item.fullDescription || item.description || '',
    duration: item.duration || '',
    priceDisplay: item.priceDisplay || `KES ${priceKes.toLocaleString()}`,
    priceKes,
    imageUrl: item.imageUrl || '',
    imageAlt: item.imageAlt || item.title || '',
    inclusions: Array.isArray(item.inclusions) ? item.inclusions : [],
    schedule: item.schedule || '',
    location: item.location || '',
  };
}

@Injectable({
  providedIn: 'root',
})
export class HttpExperiencesApi implements ExperiencesApi {
  getAll(): Observable<readonly ExperienceItem[]> {
    return from(ApiService.apiV1PublicExperiencesList()).pipe(
      map((res: any) => {
        const results = res?.results || res || [];
        if (!Array.isArray(results)) return [];
        return results.map(toExperienceItem);
      }),
      catchError(() => of([]))
    );
  }

  getByCategory(category: string): Observable<readonly ExperienceItem[]> {
    return this.getAll().pipe(
      map((items) => {
        if (!category || category === 'All services') return items;
        return items.filter((e) => e.category.toLowerCase() === category.toLowerCase());
      })
    );
  }

  getBySlug(slug: string): Observable<ExperienceItem | null> {
    return from(ApiService.apiV1PublicExperiencesRetrieve(slug)).pipe(
      map((item: any) => {
        if (!item || !item.id) return null;
        return toExperienceItem(item);
      }),
      catchError(() => of(null))
    );
  }
}

export const EXPERIENCES_API = new InjectionToken<ExperiencesApi>('EXPERIENCES_API', {
  providedIn: 'root',
  factory: () => new HttpExperiencesApi(),
});

export function provideExperiencesApi(impl: new () => ExperiencesApi = HttpExperiencesApi): Provider {
  return {
    provide: EXPERIENCES_API,
    useClass: impl,
  };
}
