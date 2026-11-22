import { Injectable, InjectionToken, Provider } from '@angular/core';
import { Observable, of } from 'rxjs';
import { ExperienceItem } from './experiences.model';

export const MOCK_EXPERIENCES: readonly ExperienceItem[] = [
  {
    id: 'exp-1',
    slug: 'sunset-dhow-sailing',
    title: 'Sunset Dhow Sailing',
    category: 'Experiences',
    tag: 'OCEAN',
    headline: 'Chase the golden coastal horizon',
    description:
      'Board a handcrafted Swahili wooden dhow as the equatorial sun dips into the reef, accompanied by fresh coastal canapés and chilled refreshments.',
    fullDescription:
      'Step aboard a traditional Swahili sailing dhow at Diani shores. Guided by seasoned local mariners, glide along the crystal lagoon while the late afternoon breeze fills the canvas sail. Enjoy freshly prepared Swahili seafood bites, chilled coconut water, and a front-row view of East Africa’s most celebrated sunset.',
    duration: '2 hours',
    priceDisplay: 'KES 8,000 / person',
    priceKes: 8000,
    imageUrl: '/assets/images/home/experience-ocean.jpg',
    imageAlt: 'Wooden dhow sailing peacefully into the golden ocean sunset',
    inclusions: [
      'Private dhow boat and skipper',
      'Freshly prepared Swahili seafood & vegetarian canapés',
      'Chilled refreshments and sparkling beverages',
      'Snorkeling gear upon request',
    ],
    schedule: 'Daily from 16:30 to 18:30',
    location: 'Diani Beach lagoon departure',
  },
  {
    id: 'exp-2',
    slug: 'the-starehe-spa',
    title: 'The Starehe Ocean Spa',
    category: 'Spa',
    tag: 'WELLNESS',
    headline: 'Holistic rejuvenation with indigenous sea botanicals',
    description:
      'Open-air treatment pavilions surrounded by frangipani blossoms, offering marine-salt exfoliations, baobab oil rituals, and restorative sound therapies.',
    fullDescription:
      'Surrender to total stillness. Our therapists incorporate locally foraged sea salt, wild baobab oil, and Kenyan frankincense to soothe tired muscles and rebalance energy. Each session concludes with an herbal infusion on the shaded ocean veranda.',
    duration: '90 mins',
    priceDisplay: 'KES 12,000 / treatment',
    priceKes: 12000,
    imageUrl: '/assets/images/home/experience-spa.jpg',
    imageAlt: 'Open-air stone spa pavilion with serene pool and tropical gardens',
    inclusions: [
      'Foot-soak welcome ritual with coastal jasmine',
      'Full body deep tissue or rhythmic wave massage',
      'Hydrating sea-botanical face mist and compress',
      'Private veranda tea & herbal elixir tasting',
    ],
    schedule: 'Daily from 09:00 to 19:00',
    location: 'Garden Spa Sanctuary, Starehe House',
  },
  {
    id: 'exp-3',
    slug: 'swahili-coastal-dining',
    title: 'Signature Dining Under the Stars',
    category: 'Dining',
    tag: 'CULINARY',
    headline: 'Fresh ocean catch grilled over coconut husk embers',
    description:
      'An intimate candlelit dining experience set on the beachfront deck, featuring catch-of-the-day fish, coconut rice, and seasonal orchard pairings.',
    fullDescription:
      'Celebrate coastal Kenyan gastronomy. Our head chef curates a four-course tasting menu spotlighting yellowfin tuna, chargrilled king prawns, and tropical fruit reductions, illuminated by lanterns and starlight.',
    duration: '3 hours',
    priceDisplay: 'KES 6,500 / person',
    priceKes: 6500,
    imageUrl: '/assets/images/home/experience-dining.jpg',
    imageAlt: 'Beachfront dinner table with lantern light overlooking the ocean waves',
    inclusions: [
      '4-course chef’s tasting menu',
      'Welcome tropical sundowner cocktail or mocktail',
      'Private dedicated server and beachfront table',
      'Sommelier wine pairing available',
    ],
    schedule: 'Seatings at 19:00 and 20:30',
    location: 'Ocean Deck & Boma',
  },
  {
    id: 'exp-4',
    slug: 'private-chauffeur-transfers',
    title: 'Private Chauffeur Transfers',
    category: 'Transfers',
    tag: 'LOGISTICS',
    headline: 'Seamless, chilled arrivals from airport to sanctuary',
    description:
      'Air-conditioned executive vehicle with dedicated driver waiting upon your arrival at Ukunda Airstrip or Mombasa International Airport.',
    fullDescription:
      'From the moment you step off the plane, your Starehe retreat begins. Enjoy chilled towels, fresh coconut water, and a quiet, scenic coastal drive directly to your villa check-in pavilion.',
    duration: '45 mins',
    priceDisplay: 'KES 4,500 / vehicle',
    priceKes: 4500,
    imageUrl: '/assets/images/home/location-diani-beach.jpg',
    imageAlt: 'Aerial turquoise view of Diani coastline and arrival route',
    inclusions: [
      'Chilled scented towels upon boarding',
      'Bottled mineral water & fresh young coconuts',
      'Luggage assistance and direct villa portering',
      'Wi-Fi enabled luxury SUV',
    ],
    schedule: '24/7 on flight schedule',
    location: 'Ukunda (UKA) or Mombasa (MBA)',
  },
  {
    id: 'exp-5',
    slug: 'kisite-marine-park-safari',
    title: 'Kisite-Mpunguti Marine Safari',
    category: 'Experiences',
    tag: 'SAFARI',
    headline: 'Snorkel alongside wild dolphins and vibrant coral atolls',
    description:
      'A full-day ocean expedition exploring the pristine coral gardens of Kisite-Mpunguti Marine National Park on an authentic Swahili motor-dhow.',
    fullDescription:
      'Journey south to the historic fishing village of Shimoni. Board our vessel into protected marine waters to swim with wild spinner dolphins and marvel at sea turtles amidst vibrant coral reefs, capped with a lavish seafood banquet on Wasini Island.',
    duration: 'Full day (7 hrs)',
    priceDisplay: 'KES 14,000 / person',
    priceKes: 14000,
    imageUrl: '/assets/images/home/room-ocean-suite.webp',
    imageAlt: 'Crystal clear turquoise lagoon with vibrant coral reefs',
    inclusions: [
      'Marine park conservation entry fees',
      'Premium snorkeling equipment and life vests',
      'Guided marine biologist snorkeling session',
      'Fresh seafood lunch with crab & coconut sauce on Wasini Island',
    ],
    schedule: 'Tuesdays, Thursdays, and Saturdays (07:30 departure)',
    location: 'Shimoni & Kisite Marine Reserve',
  },
];

export abstract class ExperiencesApi {
  abstract getAll(): Observable<readonly ExperienceItem[]>;
  abstract getByCategory(category: string): Observable<readonly ExperienceItem[]>;
  abstract getBySlug(slug: string): Observable<ExperienceItem | null>;
}

@Injectable({
  providedIn: 'root',
})
export class MockExperiencesApi implements ExperiencesApi {
  getAll(): Observable<readonly ExperienceItem[]> {
    return of(MOCK_EXPERIENCES);
  }

  getByCategory(category: string): Observable<readonly ExperienceItem[]> {
    if (category === 'All services') {
      return of(MOCK_EXPERIENCES);
    }
    return of(MOCK_EXPERIENCES.filter((e) => e.category === category));
  }

  getBySlug(slug: string): Observable<ExperienceItem | null> {
    const item = MOCK_EXPERIENCES.find((e) => e.slug === slug || e.id === slug) ?? null;
    return of(item);
  }
}

export const EXPERIENCES_API = new InjectionToken<ExperiencesApi>('EXPERIENCES_API', {
  providedIn: 'root',
  factory: () => new MockExperiencesApi(),
});

export function provideExperiencesApi(impl = MockExperiencesApi): Provider {
  return {
    provide: EXPERIENCES_API,
    useClass: impl,
  };
}
