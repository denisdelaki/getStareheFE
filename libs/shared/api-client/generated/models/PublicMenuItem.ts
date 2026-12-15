/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
/**
 * PUB-DIN-001: Individual dish inside public culinary menu category.
 */
export type PublicMenuItem = {
    id: string;
    name: string;
    slug: string;
    description: string;
    priceMinor: number;
    currency: string;
    station: string;
    dietaryTags?: Array<string>;
    allergens?: Array<string>;
    imageUrl?: string;
    isAvailable: boolean;
};

