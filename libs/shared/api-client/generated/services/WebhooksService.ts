/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { CancelablePromise } from '../core/CancelablePromise';
import { OpenAPI } from '../core/OpenAPI';
import { request as __request } from '../core/request';
export class WebhooksService {
    /**
     * M-Pesa STK Callback
     * WH-PAY-001: Safaricom Daraja STK push asynchronous callback handler.
     * @param requestBody
     * @returns any
     * @throws ApiError
     */
    public static webhooksPaymentsMpesaCreate(
        requestBody?: Record<string, any>,
    ): CancelablePromise<Record<string, any>> {
        return __request(OpenAPI, {
            method: 'POST',
            url: '/webhooks/payments/mpesa',
            body: requestBody,
            mediaType: 'application/json',
        });
    }
    /**
     * Stripe Event Webhook
     * WH-PAY-002: Stripe webhook event handler.
     * @param requestBody
     * @returns any
     * @throws ApiError
     */
    public static webhooksPaymentsStripeCreate(
        requestBody?: Record<string, any>,
    ): CancelablePromise<Record<string, any>> {
        return __request(OpenAPI, {
            method: 'POST',
            url: '/webhooks/payments/stripe',
            body: requestBody,
            mediaType: 'application/json',
        });
    }
}
