/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { PublicTenantBranding } from './PublicTenantBranding';
import type { PublicTenantContact } from './PublicTenantContact';
/**
 * PUB-TEN-001 public tenant configuration payload.
 */
export type PublicTenantConfig = {
    id: string;
    name: string;
    slug: string;
    businessType: string;
    status: string;
    subdomain: string;
    capabilities: Array<string>;
    fulfillment: Record<string, boolean>;
    branding: PublicTenantBranding;
    contact: PublicTenantContact;
};

