/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { CancelablePromise } from '../core/CancelablePromise';
import { OpenAPI } from '../core/OpenAPI';
import { request as __request } from '../core/request';
export class HealthzService {
    /**
     * Liveness Probe
     * Tenant-independent liveness health check returning 200 OK.
     * @returns any
     * @throws ApiError
     */
    public static healthzRetrieve(): CancelablePromise<Record<string, any>> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/healthz',
        });
    }
}
