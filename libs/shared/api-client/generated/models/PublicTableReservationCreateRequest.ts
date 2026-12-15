/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
/**
 * PUB-DIN-004: Guest table reservation booking payload.
 */
export type PublicTableReservationCreateRequest = {
    customerName: string;
    customerEmail: string;
    customerPhone?: string;
    reservationDate: string;
    slot: string;
    partySize?: number;
    seatingArea?: string;
    specialRequests?: string;
    tableId?: string | null;
};

