/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
/**
 * Line item representation in confirmed dining order.
 */
export type PublicOrderItemDetail = {
    id: string;
    itemName: string;
    quantity: number;
    unitPriceMinor: number;
    totalPriceMinor: number;
    station: string;
    specialNotes: string;
    modifiers?: Array<string>;
};

