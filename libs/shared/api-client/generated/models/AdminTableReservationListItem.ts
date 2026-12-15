/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
/**
 * ADM-TAB-003: Staff view of scheduled dining table reservations.
 */
export type AdminTableReservationListItem = {
    id: string;
    reference: string;
    status: string;
    readonly tableNumber: string;
    customerName: string;
    customerEmail: string;
    customerPhone: string;
    reservationDate: string;
    slot: string;
    partySize: number;
    seatingArea: string;
    specialRequests: string;
    createdAt: string;
    version: number;
};

