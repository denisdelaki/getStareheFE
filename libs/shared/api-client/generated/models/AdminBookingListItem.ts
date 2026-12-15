/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
/**
 * ADM-BKG-001: Staff view of hotel stay reservations.
 */
export type AdminBookingListItem = {
    id: string;
    reference: string;
    status: string;
    roomTitle: string;
    readonly roomNumber: string;
    readonly guestName: string;
    guestEmail: string;
    guestPhone: string;
    checkIn: string;
    checkOut: string;
    nights: number;
    adults: number;
    children: number;
    totalMinor: number;
    currency: string;
    createdAt: string;
    version: number;
};

