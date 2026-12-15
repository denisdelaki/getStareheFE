/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
/**
 * Tenant summary item for platform tenant directory (PLT-TEN-001).
 */
export type PlatformTenantItem = {
    id: string;
    name: string;
    readonly subdomain: string;
    country?: string;
    readonly propertyType: string;
    readonly isDiningOnly: boolean;
    readonly roomsCount: number;
    readonly plan: string;
    readonly priceDisplay: string;
    status: string;
    readonly features: Array<string>;
};

