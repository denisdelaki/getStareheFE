/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { PublicBookingGuestsInputRequest } from './PublicBookingGuestsInputRequest';
/**
 * PUB-BKG-001: Input for calculating stay quotation.
 */
export type PublicBookingQuoteInputRequest = {
    roomSlug: string;
    checkIn: string;
    checkOut: string;
    guests?: PublicBookingGuestsInputRequest;
    addOns?: Array<Record<string, any>>;
};

