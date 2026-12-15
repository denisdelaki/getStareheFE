/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { PillowEnum } from './PillowEnum';
import type { RoomLocationEnum } from './RoomLocationEnum';
/**
 * Strictly validated schema for member stay preferences with 1024-byte size cap.
 */
export type MemberPreferencesRequest = {
    pillow?: PillowEnum;
    dietary?: Array<string>;
    roomLocation?: RoomLocationEnum;
    newspaper?: string;
    specialRequests?: string;
};

