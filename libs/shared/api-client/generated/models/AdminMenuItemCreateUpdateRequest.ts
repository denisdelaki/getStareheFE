/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { StationEnum } from './StationEnum';
/**
 * ADM-MNU-002 & ADM-MNU-003: Create or update menu item details.
 */
export type AdminMenuItemCreateUpdateRequest = {
    categoryId: string;
    name: string;
    slug: string;
    description?: string;
    priceMinor: number;
    currency?: string;
    station?: StationEnum;
    dietaryTags?: Array<string>;
    allergens?: Array<string>;
    imageUrl?: string;
    isAvailable?: boolean;
};

