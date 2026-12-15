/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { PlatformTenantStatusUpdateRequestStatusEnum } from './PlatformTenantStatusUpdateRequestStatusEnum';
/**
 * Request payload for updating tenant status (PLT-TEN-003).
 */
export type PatchedPlatformTenantStatusUpdateRequestRequest = {
    status?: PlatformTenantStatusUpdateRequestStatusEnum;
    reason?: string;
};

