/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
/**
 * Platform subscription tier serializer (PLT-PLN-001).
 */
export type PlatformPlan = {
    id: string;
    name: string;
    slug: string;
    monthlyPriceMinor: number;
    currency: string;
    maxRooms: number | null;
    features: Array<string>;
};

