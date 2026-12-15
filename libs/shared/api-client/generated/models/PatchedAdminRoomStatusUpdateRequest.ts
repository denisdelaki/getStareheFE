/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { RoomStatusEnum } from './RoomStatusEnum';
/**
 * ADM-ROM-003: Update room housekeeping / operational status.
 */
export type PatchedAdminRoomStatusUpdateRequest = {
    status?: RoomStatusEnum;
    notes?: string;
};

