/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { RoomStatusEnum } from './RoomStatusEnum';
/**
 * ADM-ROM-002: Add new room unit to property inventory.
 */
export type AdminRoomCreateRequest = {
    roomTypeId: string;
    roomNumber: string;
    floor?: string;
    status?: RoomStatusEnum;
    notes?: string;
};

