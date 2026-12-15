/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { AdminServiceCreateStatusEnum } from './AdminServiceCreateStatusEnum';
/**
 * ADM-SRV-002: Create service / spa / transfer offering.
 */
export type AdminServiceCreateRequest = {
    name: string;
    slug: string;
    category?: string;
    tag?: string;
    headline?: string;
    description?: string;
    fullDescription?: string;
    duration?: string;
    priceKes?: number;
    basePriceMinor?: number;
    currency?: string;
    priceDisplay?: string;
    imageUrl?: string;
    imageAlt?: string;
    inclusions?: Array<string>;
    schedule?: string;
    location?: string;
    status?: AdminServiceCreateStatusEnum;
    isPublished?: boolean;
    sortOrder?: number;
};

