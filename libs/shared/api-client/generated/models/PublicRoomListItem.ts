/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
/**
 * PUB-CAT-001: Room Type item in public catalog directory.
 */
export type PublicRoomListItem = {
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
};

