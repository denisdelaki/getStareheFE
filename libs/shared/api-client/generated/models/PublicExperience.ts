/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
/**
 * PUB-EXP-001 & PUB-EXP-002: Curated experiences and retreat activities.
 */
export type PublicExperience = {
    id: string;
    slug: string;
    title: string;
    category: string;
    tag: string;
    headline: string;
    description: string;
    fullDescription: string;
    duration: string;
    readonly priceKes: number;
    readonly priceDisplay: string;
    imageUrl: string;
    imageAlt: string;
    inclusions: Array<string>;
    schedule: string;
    location: string;
};

