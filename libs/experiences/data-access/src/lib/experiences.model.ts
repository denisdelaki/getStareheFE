export type ExperienceCategory =
  | 'All services'
  | 'Rooms'
  | 'Dining'
  | 'Spa'
  | 'Experiences'
  | 'Transfers'
  | 'Essentials';

export interface ExperienceItem {
  readonly id: string;
  readonly slug: string;
  readonly title: string;
  readonly category: ExperienceCategory;
  readonly tag: string;
  readonly headline: string;
  readonly description: string;
  readonly fullDescription?: string;
  readonly duration: string;
  readonly priceDisplay: string;
  readonly priceKes: number;
  readonly imageUrl: string;
  readonly imageAlt: string;
  readonly inclusions: readonly string[];
  readonly schedule?: string;
  readonly location?: string;
}
