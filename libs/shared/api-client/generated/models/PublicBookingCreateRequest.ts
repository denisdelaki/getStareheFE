/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { PublicBookingGuestsInputRequest } from './PublicBookingGuestsInputRequest';
import type { PublicGuestDetailsRequest } from './PublicGuestDetailsRequest';
/**
 * PUB-BKG-002: Guest stay reservation hold/booking request.
 */
export type PublicBookingCreateRequest = {
    roomSlug: string;
    checkIn: string;
    checkOut: string;
    guests?: PublicBookingGuestsInputRequest;
    guestDetails: PublicGuestDetailsRequest;
    addOns?: Array<Record<string, any>>;
    payment?: Record<string, any>;
};

