/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { PublicOrderItemDetail } from './PublicOrderItemDetail';
/**
 * PUB-DIN-003: Public dining order status and line items payload.
 */
export type PublicOrderDetail = {
    id: string;
    sequentialId: string;
    trackingToken: string;
    fulfillment: string;
    status: string;
    subtotalMinor: number;
    taxMinor: number;
    totalMinor: number;
    currency: string;
    roomNumber: string;
    customerName: string;
    specialInstructions: string;
    items: Array<PublicOrderItemDetail>;
    version: number;
    createdAt: string;
    updatedAt: string;
};

