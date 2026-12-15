/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { AuthSessionResponse } from '../models/AuthSessionResponse';
import type { LoginRequestRequest } from '../models/LoginRequestRequest';
import type { MemberRegisterRequestRequest } from '../models/MemberRegisterRequestRequest';
import type { CancelablePromise } from '../core/CancelablePromise';
import { OpenAPI } from '../core/OpenAPI';
import { request as __request } from '../core/request';
export class AuthService {
    /**
     * @param requestBody
     * @returns AuthSessionResponse
     * @throws ApiError
     */
    public static authAdminLoginCreate(
        requestBody: LoginRequestRequest,
    ): CancelablePromise<AuthSessionResponse> {
        return __request(OpenAPI, {
            method: 'POST',
            url: '/auth/admin/login',
            body: requestBody,
            mediaType: 'application/json',
        });
    }
    /**
     * @returns void
     * @throws ApiError
     */
    public static authAdminLogoutCreate(): CancelablePromise<void> {
        return __request(OpenAPI, {
            method: 'POST',
            url: '/auth/admin/logout',
        });
    }
    /**
     * @returns any
     * @throws ApiError
     */
    public static authAdminRefreshCreate(): CancelablePromise<Record<string, any>> {
        return __request(OpenAPI, {
            method: 'POST',
            url: '/auth/admin/refresh',
        });
    }
    /**
     * @returns AuthSessionResponse
     * @throws ApiError
     */
    public static authAdminSessionRetrieve(): CancelablePromise<AuthSessionResponse> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/auth/admin/session',
        });
    }
    /**
     * Member Login
     * @param requestBody
     * @returns AuthSessionResponse
     * @throws ApiError
     */
    public static authMemberLoginCreate(
        requestBody: LoginRequestRequest,
    ): CancelablePromise<AuthSessionResponse> {
        return __request(OpenAPI, {
            method: 'POST',
            url: '/auth/member/login',
            body: requestBody,
            mediaType: 'application/json',
        });
    }
    /**
     * @returns void
     * @throws ApiError
     */
    public static authMemberLogoutCreate(): CancelablePromise<void> {
        return __request(OpenAPI, {
            method: 'POST',
            url: '/auth/member/logout',
        });
    }
    /**
     * Session Extension: extends sliding idle timeout.
     * @returns any
     * @throws ApiError
     */
    public static authMemberRefreshCreate(): CancelablePromise<Record<string, any>> {
        return __request(OpenAPI, {
            method: 'POST',
            url: '/auth/member/refresh',
        });
    }
    /**
     * Member Registration
     * @param requestBody
     * @returns AuthSessionResponse
     * @throws ApiError
     */
    public static authMemberRegisterCreate(
        requestBody: MemberRegisterRequestRequest,
    ): CancelablePromise<AuthSessionResponse> {
        return __request(OpenAPI, {
            method: 'POST',
            url: '/auth/member/register',
            body: requestBody,
            mediaType: 'application/json',
        });
    }
    /**
     * @returns AuthSessionResponse
     * @throws ApiError
     */
    public static authMemberSessionRetrieve(): CancelablePromise<AuthSessionResponse> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/auth/member/session',
        });
    }
    /**
     * @param requestBody
     * @returns AuthSessionResponse
     * @throws ApiError
     */
    public static authPlatformLoginCreate(
        requestBody: LoginRequestRequest,
    ): CancelablePromise<AuthSessionResponse> {
        return __request(OpenAPI, {
            method: 'POST',
            url: '/auth/platform/login',
            body: requestBody,
            mediaType: 'application/json',
        });
    }
    /**
     * @returns void
     * @throws ApiError
     */
    public static authPlatformLogoutCreate(): CancelablePromise<void> {
        return __request(OpenAPI, {
            method: 'POST',
            url: '/auth/platform/logout',
        });
    }
    /**
     * @returns AuthSessionResponse
     * @throws ApiError
     */
    public static authPlatformSessionRetrieve(): CancelablePromise<AuthSessionResponse> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/auth/platform/session',
        });
    }
}
