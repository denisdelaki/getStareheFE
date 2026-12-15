/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
/**
 * PUB-PAY-001: Initiated payment checkout intent response.
 */
export type PublicPaymentInitiateResponse = {
    paymentId: string;
    reference: string;
    status: string;
    amountMinor: number;
    currency: string;
    gateway: string;
    paymentMethod: string;
    gatewayReference: string;
    readonly checkoutInstructions: string;
};

