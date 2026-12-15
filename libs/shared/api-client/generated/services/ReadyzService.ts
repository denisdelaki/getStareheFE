/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { CancelablePromise } from '../core/CancelablePromise';
import { OpenAPI } from '../core/OpenAPI';
import { request as __request } from '../core/request';
export class ReadyzService {
    /**
     * Readiness Probe
     * Tenant-independent readiness probe verifying database and cache availability.
     * @returns any
     * @throws ApiError
     */
    public static readyzRetrieve(): CancelablePromise<Record<string, any>> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/readyz',
        });
    }
}
