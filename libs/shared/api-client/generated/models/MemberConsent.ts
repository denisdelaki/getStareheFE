/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
/**
 * MBR-CNS-001: Member privacy & GDPR/DPA consent status.
 */
export type MemberConsent = {
    marketingEmail: boolean;
    marketingSms: boolean;
    thirdPartyAnalytics: boolean;
    readonly essentialCookies: boolean;
    readonly consentHistory: Array<any>;
    readonly updatedAt: string;
    readonly version: number;
};

