/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { PublicStayPricing } from './PublicStayPricing';
/**
 * PUB-BKG-001: Authoritative stay quotation response.
 */
export type PublicBookingQuoteOutput = {
    roomTitle: string;
    roomSlug: string;
    checkIn: string;
    checkOut: string;
    datesDisplay: string;
    nights: number;
    guests: Record<string, any>;
    pricing: PublicStayPricing;
};

