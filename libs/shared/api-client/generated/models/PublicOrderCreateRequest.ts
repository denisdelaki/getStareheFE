/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { FulfillmentEnum } from './FulfillmentEnum';
import type { PublicOrderItemInputRequest } from './PublicOrderItemInputRequest';
/**
 * PUB-DIN-002: Guest dining order placement payload.
 */
export type PublicOrderCreateRequest = {
    fulfillment?: FulfillmentEnum;
    tableId?: string | null;
    roomNumber?: string;
    customerName?: string;
    customerPhone?: string;
    specialInstructions?: string;
    items: Array<PublicOrderItemInputRequest>;
};

