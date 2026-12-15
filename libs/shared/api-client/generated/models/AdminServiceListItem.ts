/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
/**
 * ADM-SRV-001: Staff view of catalog service/experience item.
 */
export type AdminServiceListItem = {
    id: string;
    name: string;
    slug: string;
    category: string;
    tag: string;
    headline: string;
    description: string;
    fullDescription: string;
    duration: string;
    readonly priceKes: number;
    readonly price: number;
    basePriceMinor: number;
    currency: string;
    readonly priceDisplay: string;
    imageUrl: string;
    imageAlt: string;
    inclusions: Array<string>;
    schedule: string;
    location: string;
    status: string;
    isPublished: boolean;
    readonly visibility: string;
    sortOrder: number;
    version: number;
};

