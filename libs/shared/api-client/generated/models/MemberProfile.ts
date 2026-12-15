/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { MemberPreferences } from './MemberPreferences';
/**
 * MBR-PRF-001: Member profile representation.
 */
export type MemberProfile = {
    readonly id: string;
    readonly email: string;
    firstName: string;
    lastName: string;
    phone: string | null;
    preferences?: MemberPreferences;
    readonly version: number;
};

