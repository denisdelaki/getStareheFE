/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
/**
 * PUB-DIN-004: Confirmed dining table reservation details.
 */
export type PublicTableReservationDetail = {
    id: string;
    reference: string;
    accessToken: string;
    status: string;
    reservationDate: string;
    slot: string;
    partySize: number;
    seatingArea: string;
    readonly tableNumber: string;
    customerName: string;
    createdAt: string;
    version: number;
};

