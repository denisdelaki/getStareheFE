export interface HeroContent {
  readonly eyebrow: string;
  readonly title: string;
  readonly subtext: string;
  readonly coordinates: string;
  readonly imageUrl: string;
  readonly imageAlt: string;
}

export interface WelcomeContent {
  readonly eyebrow: string;
  readonly titlePart1: string;
  readonly titlePart2: string;
  readonly paragraph: string;
}

export interface RoomsSectionContent {
  readonly eyebrow: string;
  readonly title: string;
  readonly ctaLabel: string;
}

export interface ExperienceItem {
  readonly id: string;
  readonly title: string;
  readonly linkText: string;
  readonly route: string;
  readonly imageUrl: string;
  readonly imageAlt: string;
}

export interface ExperiencesSectionContent {
  readonly eyebrow: string;
  readonly title: string;
  readonly items: readonly ExperienceItem[];
}

export interface TestimonialItem {
  readonly id: string;
  readonly quote: string;
  readonly author: string;
  readonly location: string;
  readonly status: string;
}

export interface LocationCtaContent {
  readonly eyebrow: string;
  readonly titlePart1: string;
  readonly titlePart2: string;
  readonly address: string;
  readonly distance: string;
  readonly assistance: string;
  readonly ctaLabel: string;
  readonly imageUrl: string;
  readonly imageAlt: string;
}

export const HOME_PAGE_CONTENT = {
  hero: {
    eyebrow: 'A SLOWER RHYTHM. A DEEPER CONNECTION.',
    title: 'Somewhere you can just be.',
    subtext: 'A secluded coastal sanctuary on Kenya’s sun-kissed shores.',
    coordinates: 'DIANI BEACH, KENYA   04°16′ S  39°35′ E',
    imageUrl: '/assets/images/home/hero-coastal-sanctuary.jpg',
    imageAlt: 'Aerial terrace view of Starehe House with infinity pool overlooking Diani beach',
  },
  welcome: {
    eyebrow: 'WELCOME TO STAREHE HOUSE',
    titlePart1: 'Not just a place.',
    titlePart2: 'A feeling you take with you.',
    paragraph:
      'Barefoot mornings. Ocean-breeze afternoons. Spaces made for unhurried moments, and people who make you feel at home.',
  },
  rooms: {
    eyebrow: 'ROOM TO UNWIND',
    title: 'Your own little world.',
    ctaLabel: 'View all rooms →',
  },
  experiences: {
    eyebrow: 'MORE THAN A STAY',
    title: 'Follow your curiosity.',
    items: [
      {
        id: 'dining',
        title: 'Taste the coast',
        linkText: 'Signature dining',
        route: '/dine',
        imageUrl: '/assets/images/home/experience-taste-the-coast.webp',
        imageAlt: 'Candlelit seaside terrace dinner overlooking the ocean',
      },
      {
        id: 'spa',
        title: 'Return to yourself',
        linkText: 'The Starehe Spa',
        route: '/spa',
        imageUrl: '/assets/images/home/experience-return-to-yourself.webp',
        imageAlt: 'Thatched spa pavilion surrounded by tropical foliage and calm waters',
      },
      {
        id: 'experiences',
        title: 'Chase the horizon',
        linkText: 'Curated experiences',
        route: '/experiences',
        imageUrl: '/assets/images/home/experience-chase-the-horizon.webp',
        imageAlt: 'Traditional wooden dhow sailing into the golden sunset',
      },
    ],
  },
  testimonial: {
    eyebrow: 'WORDS WE TREASURE',
    items: [
      {
        id: 'testimonial-1',
        quote: '“The kind of place that stays with you long after the sand has left your shoes.”',
        author: 'AMELIA R.',
        location: 'LONDON',
        status: 'VERIFIED GUEST',
      },
    ],
  },
  location: {
    eyebrow: 'A LITTLE CLOSER TO PARADISE',
    titlePart1: 'Find us where',
    titlePart2: 'the ocean slows down.',
    address: 'Diani Beach Road, Kwale County, Kenya',
    distance: '45 minutes from Ukunda Airport',
    assistance: 'Our team can arrange your arrival.',
    ctaLabel: 'Plan your arrival →',
    imageUrl: '/assets/images/home/location-diani-reef.webp',
    imageAlt: 'Aerial turquoise waters, coral reef and white sand beach in Diani',
  },
} as const;
