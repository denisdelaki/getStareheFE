/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
/**
 * ADM-MNU-001: Staff view of menu item with cost and station.
 */
export type AdminMenuItem = {
    id: string;
    categoryId: string;
    readonly categoryName: string;
    name: string;
    slug: string;
    description: string;
    priceMinor: number;
    currency: string;
    station: string;
    dietaryTags: Array<string>;
    allergens: Array<string>;
    imageUrl: string;
    isAvailable: boolean;
    version: number;
    updatedAt: string;
};

