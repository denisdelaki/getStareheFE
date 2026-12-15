/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { AdminTimelineBarStatusEnum } from './AdminTimelineBarStatusEnum';
import type { ColorEnum } from './ColorEnum';
/**
 * Timeline bar representing a confirmed or in-house stay.
 */
export type AdminTimelineBar = {
    bookingId: string;
    guestName: string;
    startDate: string;
    endDate: string;
    color: ColorEnum;
    status: AdminTimelineBarStatusEnum;
};

