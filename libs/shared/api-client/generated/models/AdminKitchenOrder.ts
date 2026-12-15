/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { AdminKitchenOrderItem } from './AdminKitchenOrderItem';
/**
 * ADM-KIT-001: Kitchen order ticket for Kanban board.
 */
export type AdminKitchenOrder = {
    id: string;
    sequentialId: string;
    fulfillment: string;
    status: string;
    readonly tableNumber: string;
    roomNumber: string;
    customerName: string;
    specialInstructions: string;
    items: Array<AdminKitchenOrderItem>;
    version: number;
    createdAt: string;
    updatedAt: string;
};

