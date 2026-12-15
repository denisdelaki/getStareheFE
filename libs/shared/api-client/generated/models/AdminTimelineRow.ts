/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { AdminTimelineBar } from './AdminTimelineBar';
/**
 * ADM-BKG-002: Timeline matrix row for a physical room.
 */
export type AdminTimelineRow = {
    roomLabel: string;
    roomNumber: string;
    bars: Array<AdminTimelineBar>;
};

