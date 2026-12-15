/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { MemberPreferencesRequest } from './MemberPreferencesRequest';
/**
 * MBR-PRF-002: Member profile update request.
 */
export type PatchedMemberProfileUpdateRequest = {
    firstName?: string;
    lastName?: string;
    phone?: string | null;
    preferences?: MemberPreferencesRequest;
};

