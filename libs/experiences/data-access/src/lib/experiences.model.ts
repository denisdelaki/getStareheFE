export type ExperienceCategory = string;

export interface ExperienceReviews {
  items: { rating: number; comment: string; reviewedAt: string }[];
  count: number;
  average: number | null;
  nextCursor: string | null;
}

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
  readonly images: readonly string[];
  readonly imageAlt: string;
  readonly inclusions: readonly string[];
  readonly schedule?: string;
  readonly location?: string;
}
