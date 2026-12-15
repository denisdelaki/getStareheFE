/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
/**
 * ADM-TAB-004: Create scheduled table reservation by staff.
 */
export type AdminTableReservationCreateRequest = {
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

