import { Injectable, InjectionToken, Provider } from '@angular/core';
import { Observable, from, of, throwError } from 'rxjs';
import { map, catchError } from 'rxjs/operators';
import { ApiError, ApiService, apiRequest, OpenAPI, PublicExperience } from '@org/shared-api-client';
import { ExperienceItem, ExperienceReviews } from './experiences.model';

export abstract class ExperiencesApi {
  abstract getAll(): Observable<readonly ExperienceItem[]>;
  abstract getByCategory(category: string): Observable<readonly ExperienceItem[]>;
  abstract getBySlug(slug: string): Observable<ExperienceItem | null>;
  abstract getReviews(id: string, cursor?: string): Observable<ExperienceReviews>;
}

type ExperienceResponse = PublicExperience & {
  images?: string[];
  name?: string;
  shortDescription?: string;
  priceMinor?: number;
  price?: number;
};

function toExperienceItem(item: ExperienceResponse): ExperienceItem {
  const images = [...new Set([item.imageUrl, ...(item.images ?? [])].filter(Boolean))]
    .map(url => url.startsWith('/api/') ? OpenAPI.BASE.replace(/\/$/, '') + url : url);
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
    headline: item.headline || '',
    description: item.shortDescription || item.description || '',
    fullDescription: item.fullDescription || '',
    duration: item.duration || '',
    priceDisplay: item.priceDisplay || `KES ${priceKes.toLocaleString()}`,
    priceKes,
    images,
    imageUrl: images[0] || '',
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
        const list: ExperienceResponse[] = Array.isArray(res)
          ? res
          : Array.isArray(res?.items)
            ? res.items
            : Array.isArray(res?.results)
              ? res.results
              : [];
        return list.map(toExperienceItem);
      })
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
      map(toExperienceItem),
      catchError(error => error instanceof ApiError && error.status === 404
        ? of(null) : throwError(() => error))
    );
  }

  getReviews(id: string, cursor?: string): Observable<ExperienceReviews> {
    return from(apiRequest<ExperienceReviews>(OpenAPI, {
      method: 'GET',
      url: '/api/v1/public/experiences/{id}/reviews',
      path: { id },
      query: { cursor },
    }));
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
