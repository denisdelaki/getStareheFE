/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
/**
 * PUB-CAT-003: Full room type detail, amenities, and policies.
 */
export type PublicRoomDetail = {
    id: string;
    name: string;
    slug: string;
    description: string;
    baseOccupancy: number;
    maxOccupancy: number;
    basePriceMinor: number;
    currency: string;
    readonly priceDisplay: string;
    amenities?: Array<string>;
    images?: Array<string>;
    isPublished: boolean;
    version: number;
};

