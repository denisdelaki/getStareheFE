/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
/**
 * Line item displayed on kitchen display system / Kanban ticket.
 */
export type AdminKitchenOrderItem = {
    id: string;
    itemName: string;
    quantity: number;
    station: string;
    specialNotes: string;
    modifiers?: Array<string>;
};

