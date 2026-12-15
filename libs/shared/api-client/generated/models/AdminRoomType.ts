/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
/**
 * ADM-CAT-001: Staff room type specification.
 */
export type AdminRoomType = {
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
    createdAt: string;
    updatedAt: string;
};

