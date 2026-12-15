/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
/**
 * Full tenant profile for platform administration (PLT-TEN-002).
 */
export type PlatformTenantDetail = {
    id: string;
    name: string;
    slug: string;
    businessType: string;
    status: string;
    readonly subdomain: string;
    readonly domains: Array<Record<string, any>>;
    createdAt: string;
    updatedAt: string;
};

