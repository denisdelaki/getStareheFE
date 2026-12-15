/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { AuthUserResponse } from './AuthUserResponse';
export type AuthSessionResponse = {
    user: AuthUserResponse;
    idle_expires_at: string;
    absolute_expires_at: string;
};

