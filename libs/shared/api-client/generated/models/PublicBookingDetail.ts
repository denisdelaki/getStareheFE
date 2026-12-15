/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
/**
 * PUB-BKG-002 & PUB-BKG-003: Confirmed booking summary.
 */
export type PublicBookingDetail = {
    reference: string;
    accessToken: string;
    status: string;
    roomTitle: string;
    roomSlug: string;
    checkIn: string;
    checkOut: string;
    readonly datesDisplay: string;
    nights: number;
    readonly guests: Record<string, any>;
    readonly pricing: Record<string, any>;
    readonly calendarInviteUrl: string;
    createdAt: string;
    version: number;
};

